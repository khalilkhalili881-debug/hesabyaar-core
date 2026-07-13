# Administrator Permissions — HesabYaar ERP v1.8.9

The Enterprise Control Center recognises five presentation roles. Certified
security policies remain the source of truth at the API layer; the roles
below describe intended administrative capabilities.

| Role                  | View | Create | Modify | Restore | Approve | Manage |
|-----------------------|:----:|:------:|:------:|:-------:|:-------:|:------:|
| Owner                 |  ✓   |   ✓    |   ✓    |    ✓    |    ✓    |   ✓    |
| System Administrator  |  ✓   |   ✓    |   ✓    |    ✓    |    ✓    |   ✓    |
| Administrator         |  ✓   |   ✓    |   ✓    |         |    ✓    |        |
| Manager               |  ✓   |        |        |         |    ✓    |        |
| Custom Role           |  ✓   |  cfg   |  cfg   |   cfg   |   cfg   |  cfg   |

## Notes

* Only Owner and System Administrator can manage licensing and disaster
  recovery.
* Custom Roles inherit `View` by default and add capabilities per
  organisation policy.
* Permission changes are logged to the security audit stream.
