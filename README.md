# ServiceNow: Find Closed RITM with Open SLA

## Overview

This repository contains ServiceNow scripts and queries to identify Request Item (RITM) records that are in a **Closed** state but still have associated SLA records in an **Open** state.

## Problem Statement

In ServiceNow environments, it's possible for RITM records to be closed while their associated SLAs remain open. This can happen due to:

- **Failed SLA workflows**: SLA closure workflows didn't execute properly
- **Business rule issues**: Business rules failed to close SLAs when closing RITMs
- **Manual closures**: RITMs were manually closed without triggering SLA closure
- **Data integrity issues**: System errors preventing proper SLA state updates

This creates:
- Inaccurate SLA reporting
- Open tasks in SLA dashboards for closed items
- Potential compliance and audit issues

## Solution

This repository provides scripts to:

1. **Identify** all closed RITMs with open SLAs
2. **Report** detailed information about each case
3. **Provide** actionable data for remediation

## Files

### `find_closed_ritm_open_sla.js`

Main script that queries ServiceNow tables to find and report closed RITMs with open SLAs.

**Tables Queried:**
- `sc_req_item` - Service Catalog Request Item table
- `task_sla` - Task SLA table

**Closed States Checked:**
- State 3: Closed Complete
- State 4: Closed Incomplete

**SLA States Considered "Open":**
- Stage ≠ "completed"
- Stage ≠ "cancelled"
- Active = true

### `queries.md`

Additional query examples and encoded queries for direct use in ServiceNow.

## Usage

### Method 1: Scripts - Background (Recommended)

1. Log in to your ServiceNow instance
2. Navigate to **System Definition > Scripts - Background**
3. Copy the contents of `find_closed_ritm_open_sla.js`
4. Paste into the script field
5. Click **Run script**
6. Review the output in the log

### Method 2: List View (Quick Check)

Use the encoded queries in `queries.md` to create filtered list views for quick checks.

## Output

The script provides:

### Console Log Output
- Total closed RITMs found
- Each RITM with open SLAs (with details)
- Summary count of issues found

### Returned Object
```javascript
{
    total_closed_ritms_checked: <number>,
    ritms_with_open_slas: <number>,
    results: [
        {
            ritm_number: "RITM0010001",
            ritm_sys_id: "abc123...",
            ritm_state: "Closed Complete",
            ritm_short_description: "...",
            ritm_closed_at: "2026-01-14 10:30:00",
            ritm_closed_by: "John Doe",
            open_slas: [
                {
                    sla_number: "SLA0001",
                    sla_sys_id: "def456...",
                    sla_definition: "RITM Resolution",
                    sla_stage: "in_progress",
                    sla_has_breached: false,
                    sla_breach_time: "2026-01-15 12:00:00",
                    sla_business_percentage: "45.5"
                }
            ]
        }
    ]
}
```

## Sample Output

```
=== Starting Search for Closed RITMs with Open SLAs ===
Total Closed RITMs found: 1523

*** FOUND: RITM RITM0010001 is Closed but has 1 open SLA(s) ***
   RITM State: Closed Complete
   Closed At: 2026-01-14 10:30:00
   Closed By: John Doe
   -> Open SLA: RITM Resolution (Stage: in_progress, Breached: false)

=== SEARCH COMPLETE ===
Total Closed RITMs with Open SLAs: 1
```

## Remediation

Once identified, you can:

1. **Manual Fix**: Open each RITM and manually close associated SLAs
2. **Bulk Fix Script**: Create a script to automatically close SLAs for closed RITMs
3. **Business Rule Fix**: Update business rules to prevent future occurrences
4. **Workflow Fix**: Repair SLA closure workflows

## Performance Considerations

- **Large Environments**: This script may take time in environments with many closed RITMs
- **Optimization**: Consider adding date ranges to limit the search scope
- **Scheduling**: Can be adapted to run as a scheduled job for regular monitoring

## Best Practices

1. **Run in Sub-Production First**: Test the script in a non-production instance
2. **Review Results**: Analyze patterns before mass remediation
3. **Monitor Regularly**: Schedule periodic checks to catch new occurrences
4. **Fix Root Cause**: Address underlying workflow/business rule issues

## Requirements

- ServiceNow instance access
- `admin` or equivalent role with:
  - Read access to `sc_req_item` table
  - Read access to `task_sla` table
  - Ability to run background scripts

## Version

- **Version**: 1.0.0
- **Last Updated**: 2026-01-14
- **ServiceNow Compatibility**: Tested on Paris, Quebec, Rome releases

## License

This script is provided as-is for ServiceNow administrative and troubleshooting purposes.

## Support

For issues or questions, please consult your ServiceNow administrator or ServiceNow documentation.
