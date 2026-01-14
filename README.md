# ServiceNow Scripts and Utilities

## Overview

This repository contains ServiceNow scripts, utilities, and implementation guides for:

1. **RITM/SLA Management**: Scripts to identify and fix Request Item (RITM) records that are in a **Closed** state but still have associated SLA records in an **Open** state
2. **Service Catalogue Enhancements**: Client scripts for dynamic RITM naming based on choice field selections

---

## Table of Contents

- [RITM/SLA Management](#ritmsla-management)
  - [Problem Statement](#problem-statement)
  - [Solution](#solution)
  - [Files](#files)
  - [Usage](#usage)
- [Service Catalogue Choice-Based Naming](#service-catalogue-choice-based-naming)
  - [Overview](#catalogue-overview)
  - [Quick Start](#quick-start)
  - [Files](#catalogue-files)

---

## RITM/SLA Management

### Problem Statement

In ServiceNow environments, it's possible for RITM records to be closed while their associated SLAs remain open. This can happen due to:

- **Failed SLA workflows**: SLA closure workflows didn't execute properly
- **Business rule issues**: Business rules failed to close SLAs when closing RITMs
- **Manual closures**: RITMs were manually closed without triggering SLA closure
- **Data integrity issues**: System errors preventing proper SLA state updates

This creates:
- Inaccurate SLA reporting
- Open tasks in SLA dashboards for closed items
- Potential compliance and audit issues

### Solution

This repository provides scripts to:

1. **Identify** all closed RITMs with open SLAs
2. **Report** detailed information about each case
3. **Provide** actionable data for remediation

### Files

#### `find_closed_ritm_open_sla.js`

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

#### `fix_closed_ritm_open_sla.js`

Script to automatically close SLAs for closed RITMs. Includes a DRY_RUN mode for safety.

#### `queries.md`

Additional query examples and encoded queries for direct use in ServiceNow.

### Usage

#### Method 1: Scripts - Background (Recommended)

1. Log in to your ServiceNow instance
2. Navigate to **System Definition > Scripts - Background**
3. Copy the contents of `find_closed_ritm_open_sla.js`
4. Paste into the script field
5. Click **Run script**
6. Review the output in the log

#### Method 2: List View (Quick Check)

Use the encoded queries in `queries.md` to create filtered list views for quick checks.

### Output

The script provides:

#### Console Log Output
- Total closed RITMs found
- Each RITM with open SLAs (with details)
- Summary count of issues found

#### Returned Object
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

### Sample Output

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

### Remediation

Once identified, you can:

1. **Manual Fix**: Open each RITM and manually close associated SLAs
2. **Bulk Fix Script**: Create a script to automatically close SLAs for closed RITMs
3. **Business Rule Fix**: Update business rules to prevent future occurrences
4. **Workflow Fix**: Repair SLA closure workflows

### Performance Considerations

- **Large Environments**: This script may take time in environments with many closed RITMs
- **Optimization**: Consider adding date ranges to limit the search scope
- **Scheduling**: Can be adapted to run as a scheduled job for regular monitoring

### Best Practices

1. **Run in Sub-Production First**: Test the script in a non-production instance
2. **Review Results**: Analyze patterns before mass remediation
3. **Monitor Regularly**: Schedule periodic checks to catch new occurrences
4. **Fix Root Cause**: Address underlying workflow/business rule issues

### Requirements

- ServiceNow instance access
- `admin` or equivalent role with:
  - Read access to `sc_req_item` table
  - Read access to `task_sla` table
  - Ability to run background scripts

---

## Service Catalogue Choice-Based Naming

### Catalogue Overview

Dynamically update RITM (Request Item) short descriptions based on user selections from choice fields in Service Catalogue forms. This provides meaningful, context-rich RITM names instead of generic descriptions.

**Example:**
- User selects "Laptop" from "Item Type" → Short description becomes "Hardware Request - Laptop"
- User selects multiple fields → "Software - Microsoft Office - Professional License"

### Quick Start

1. **Identify your choice field variable name**
   - Navigate to: **Service Catalog > Catalog Definitions > Maintain Items**
   - Open your catalogue item
   - Note the variable **Name** (e.g., `item_type`)

2. **Create Client Script**
   - Navigate to: **System Definition > Client Scripts**
   - Click **New**
   - Configure:
     - **Name**: Update RITM Name on Choice Change
     - **Table**: sc_req_item
     - **Type**: onChange
     - **Field name**: variables.[your_variable_name]
     - **Active**: ✓

3. **Use a template from the files below**

### Catalogue Files

#### `catalogue_choice_naming_client_script.js`

Contains 7 ready-to-use client script examples:
1. **Simple Choice Replacement** - Basic single-field naming
2. **Multiple Fields** - Combine values from multiple choice fields
3. **Custom Mapping** - Map choice values to predefined descriptions
4. **Preserve Prefix** - Keep existing prefixes (e.g., request numbers)
5. **Comprehensive** - Enterprise-grade with error handling
6. **User Context** - Include user information in description
7. **Quantity Aware** - Include quantity in description

#### `CATALOGUE_CHOICE_NAMING_GUIDE.md`

Complete implementation guide with:
- Step-by-step instructions
- Configuration examples
- Testing procedures
- Troubleshooting guide
- Best practices
- Advanced scenarios

#### `quick_reference_template.js`

Quick copy-paste templates for rapid implementation:
- Template A: Single choice field
- Template B: Multiple choice fields
- Template C: Custom mapping
- Template D: Production-ready with error handling
- Common customization patterns
- Debugging tips and testing checklist

### Key Features

- **Real-time Updates**: Description changes as user selects choices
- **Flexible Patterns**: Support for single or multiple fields
- **Error Handling**: Graceful handling of empty/null values
- **Custom Mapping**: Map internal values to user-friendly descriptions
- **Production Ready**: Includes error handling and validation

### Common Use Cases

1. **Hardware Requests**: "Hardware - Laptop", "Hardware - Monitor"
2. **Software Requests**: "Software - Adobe Acrobat - Standard License"
3. **Access Requests**: "Access Request - SAP", "Access Request - Salesforce"
4. **Facilities Requests**: "Facilities - Office Move - Building A to B"
5. **HR Requests**: "HR - New Hire Onboarding", "HR - Termination Processing"

### Getting Help

- See `CATALOGUE_CHOICE_NAMING_GUIDE.md` for detailed implementation instructions
- Use `quick_reference_template.js` for quick copy-paste templates
- Check troubleshooting section in the guide for common issues

---

## Version

- **Version**: 2.0.0
- **Last Updated**: 2026-01-14
- **ServiceNow Compatibility**: Tested on Paris, Quebec, Rome, San Diego, Tokyo, Utah releases

## License

These scripts and guides are provided as-is for ServiceNow administrative, development, and troubleshooting purposes.

## Support

For issues or questions:
- Consult the detailed documentation in the respective guide files
- Review ServiceNow documentation
- Contact your ServiceNow administrator
