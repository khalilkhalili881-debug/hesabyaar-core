import { useEffect, useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const COMPANY_KEY = "hy_active_company";
const BRANCH_KEY = "hy_active_branch";

export type CompanyMembership = {
  company_id: string;
  role: "owner" | "admin" | "accountant" | "manager" | "viewer";
  companies: { id: string; name: string; business_type: string; base_currency_code: string } | null;
};

export function useMyCompanies() {
  return useQuery({
    queryKey: ["my-companies"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_company_roles")
        .select("company_id, role, companies(id, name, business_type, base_currency_code)")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as CompanyMembership[];
    },
  });
}

export function useBranches(companyId: string | null) {
  return useQuery({
    queryKey: ["branches", companyId],
    enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("branches")
        .select("id, name, is_main, is_active")
        .eq("company_id", companyId!)
        .is("deleted_at", null)
        .order("is_main", { ascending: false })
        .order("name");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useActiveCompany() {
  const [companyId, setCompanyIdState] = useState<string | null>(() =>
    typeof window === "undefined" ? null : localStorage.getItem(COMPANY_KEY),
  );
  const [branchId, setBranchIdState] = useState<string | null>(() =>
    typeof window === "undefined" ? null : localStorage.getItem(BRANCH_KEY),
  );
  const { data: companies, isLoading, isSuccess, isFetching } = useMyCompanies();
  const { data: branches } = useBranches(companyId);

  useEffect(() => {
    if (!companies?.length) return;
    if (!companyId || !companies.find((c) => c.company_id === companyId)) {
      const first = companies[0].company_id;
      setCompanyIdState(first);
      localStorage.setItem(COMPANY_KEY, first);
    }
  }, [companies, companyId]);

  useEffect(() => {
    if (!branches?.length) return;
    if (!branchId || !branches.find((b) => b.id === branchId)) {
      const main = branches.find((b) => b.is_main) ?? branches[0];
      setBranchIdState(main.id);
      localStorage.setItem(BRANCH_KEY, main.id);
    }
  }, [branches, branchId]);

  const setCompanyId = useCallback((id: string) => {
    localStorage.setItem(COMPANY_KEY, id);
    localStorage.removeItem(BRANCH_KEY);
    setCompanyIdState(id);
    setBranchIdState(null);
  }, []);
  const setBranchId = useCallback((id: string) => {
    localStorage.setItem(BRANCH_KEY, id);
    setBranchIdState(id);
  }, []);

  const current = companies?.find((c) => c.company_id === companyId) ?? null;

  return {
    companies: companies ?? [],
    branches: branches ?? [],
    companyId,
    branchId,
    setCompanyId,
    setBranchId,
    role: current?.role ?? null,
    company: current?.companies ?? null,
    isLoading,
    hasNoCompanies: isSuccess && !isFetching && (companies?.length ?? 0) === 0,
  };
}

export function canWriteAccounting(role: string | null) {
  return role === "owner" || role === "admin" || role === "accountant";
}
export function canManageSettings(role: string | null) {
  return role === "owner" || role === "admin";
}
