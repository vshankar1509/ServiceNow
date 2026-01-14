# ServiceNow Catalogue Item - Choice-Based Naming Implementation Guide

## Overview

This guide provides step-by-step instructions for implementing dynamic RITM (Request Item) naming based on user choice selections in ServiceNow Service Catalogue forms.

## Table of Contents

1. [Use Case](#use-case)
2. [Prerequisites](#prerequisites)
3. [Implementation Steps](#implementation-steps)
4. [Configuration Examples](#configuration-examples)
5. [Testing](#testing)
6. [Troubleshooting](#troubleshooting)
7. [Best Practices](#best-practices)

---

## Use Case

**Problem:** Default RITM short descriptions are generic and don't provide meaningful context about what was requested.

**Solution:** Automatically update the RITM short_description field based on user selections from choice fields in the catalogue item form.

**Example:**
- User selects "Laptop" from an "Item Type" choice field
- Short description automatically updates to: "Hardware Request - Laptop"

---

## Prerequisites

- ServiceNow instance with Service Catalog module
- Admin or appropriate role to create Client Scripts
- Existing Catalogue Item with choice-type variables
- Knowledge of your catalogue item's variable names

---

## Implementation Steps

### Step 1: Identify Your Choice Field Variable Name

1. Navigate to **Service Catalog > Catalog Definitions > Maintain Items**
2. Find and open your catalogue item
3. Scroll to the **Variables** section
4. Note the **Name** field of the choice variable (e.g., `item_type`, `software_category`)
5. Remember this format: `variables.[variable_name]`

### Step 2: Create the Client Script

1. Navigate to **System Definition > Client Scripts**
2. Click **New** button
3. Fill in the form:

   | Field | Value |
   |-------|-------|
   | **Name** | Update RITM Name on [Field Name] Change |
   | **Table** | sc_req_item |
   | **UI Type** | Desktop (or All) |
   | **Type** | onChange |
   | **Field name** | variables.[your_variable_name] |
   | **Active** | ✓ (checked) |
   | **Inherited** | ✗ (unchecked) |
   | **Global** | ✓ (checked) |
   | **Description** | Updates short_description when [field] changes |

4. In the **Script** field, paste your chosen script from `catalogue_choice_naming_client_script.js`

5. Click **Submit**

### Step 3: Customize the Script

Modify the script to match your specific requirements:

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    // CUSTOMIZE: Replace 'variables.item_type' with your actual variable name
    var choiceValue = g_form.getDisplayBox('variables.item_type').value;

    // CUSTOMIZE: Modify the description template as needed
    var newDescription = 'Hardware Request - ' + choiceValue;

    g_form.setValue('short_description', newDescription);
}
```

### Step 4: Test the Implementation

See [Testing](#testing) section below.

---

## Configuration Examples

### Example 1: Simple Hardware Request

**Requirement:** Update description when user selects hardware type

**Variable Name:** `item_type`

**Client Script Configuration:**
- **Table:** sc_req_item
- **Type:** onChange
- **Field name:** variables.item_type

**Script:**
```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    var choiceValue = g_form.getDisplayBox('variables.item_type').value;
    var newDescription = 'Hardware Request - ' + choiceValue;
    g_form.setValue('short_description', newDescription);
}
```

**Result:**
- User selects "Laptop" → "Hardware Request - Laptop"
- User selects "Monitor" → "Hardware Request - Monitor"

---

### Example 2: Multi-Field Software Request

**Requirement:** Combine software category, product name, and license type

**Variable Names:**
- `software_category` (e.g., "Productivity", "Design", "Development")
- `product_name` (e.g., "Microsoft Office", "Adobe Creative Cloud")
- `license_type` (e.g., "Standard", "Professional")

**Client Script Configuration:**
- Create 3 separate client scripts (one for each field)
- OR create 1 script and trigger it from all 3 fields

**Script:**
```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading) {
        return;
    }

    var category = g_form.getDisplayBox('variables.software_category').value;
    var product = g_form.getDisplayBox('variables.product_name').value;
    var license = g_form.getDisplayBox('variables.license_type').value;

    if (category && product) {
        var description = category + ' - ' + product;
        if (license) {
            description += ' - ' + license;
        }
        g_form.setValue('short_description', description);
    }
}
```

**Result:**
- "Productivity - Microsoft Office - Professional"
- "Design - Adobe Creative Cloud - Standard"

---

### Example 3: Custom Mapping with Lookup

**Requirement:** Map choice values to specific, predefined descriptions

**Variable Name:** `request_type`

**Script:**
```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    // Map internal values to user-friendly descriptions
    var descriptionMap = {
        'new_hire': 'New Hire IT Setup',
        'termination': 'Employee Offboarding - IT Access Removal',
        'transfer': 'Department Transfer - IT Equipment Move',
        'replacement': 'Equipment Replacement Request'
    };

    var description = descriptionMap[newValue] || 'IT Service Request';
    g_form.setValue('short_description', description);
}
```

**Result:**
- User selects "New Hire" → "New Hire IT Setup"
- User selects "Termination" → "Employee Offboarding - IT Access Removal"

---

## Testing

### Test Procedure

1. **Open the Catalogue Item:**
   - Navigate to **Self-Service > Service Catalog**
   - Find your catalogue item and click to open the form

2. **Test Choice Selection:**
   - Select a value from your choice field
   - Observe the **Short Description** field
   - It should update automatically

3. **Test Edge Cases:**
   - Clear the choice field (if allowed) - description should not update
   - Select different values - description should change each time
   - Submit the form - verify the RITM record has the correct description

4. **Test Multiple Fields (if applicable):**
   - Select values from different fields in various orders
   - Ensure description builds correctly regardless of order

### Verification Checklist

- [ ] Description updates immediately when choice is selected
- [ ] Description is meaningful and follows naming convention
- [ ] No JavaScript errors in browser console (F12)
- [ ] RITM record saves with correct short_description
- [ ] Works on both Desktop and Mobile (if UI Type is "All")
- [ ] Does not interfere with other form functionality

---

## Troubleshooting

### Issue 1: Script Doesn't Execute

**Symptoms:** Choice field changes but short description doesn't update

**Solutions:**
1. Verify client script is **Active**
2. Check **Field name** matches exactly: `variables.[name]`
3. Open browser console (F12) and check for JavaScript errors
4. Verify **Table** is set to `sc_req_item`
5. Clear browser cache and reload form

### Issue 2: Wrong Field Value

**Symptoms:** Description shows undefined, blank, or internal value

**Solutions:**
1. Use `getDisplayBox().value` for display value (user-friendly)
2. Use `getValue()` for internal value (database value)
3. Check variable name spelling
4. Verify the variable exists in the catalogue item

**Example:**
```javascript
// CORRECT - Gets display value (e.g., "Laptop")
var display = g_form.getDisplayBox('variables.item_type').value;

// INCORRECT - Gets internal value (e.g., "laptop_001")
var internal = g_form.getValue('variables.item_type');
```

### Issue 3: Description Not Saving

**Symptoms:** Description updates on form but reverts after submit

**Solutions:**
1. Verify `short_description` field is not read-only
2. Check for Business Rules that might override the value
3. Verify no workflows are resetting the description
4. Add a condition to skip execution if `isLoading` is true

### Issue 4: Script Runs on Page Load

**Symptoms:** Description changes when form loads

**Solution:**
Add the `isLoading` check at the beginning of your script:
```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return; // Exit early on page load
    }
    // Your logic here
}
```

### Issue 5: Multiple Scripts Conflicting

**Symptoms:** Description is overwritten by different scripts

**Solutions:**
1. Consolidate multiple onChange scripts into one
2. Use execution order (Order field in Client Script)
3. Add conditions to determine which script should run

---

## Best Practices

### 1. Always Check isLoading

Prevent scripts from running during form initialization:

```javascript
if (isLoading || newValue === '') {
    return;
}
```

### 2. Use Display Values for User-Friendly Names

```javascript
// Good - Shows "Laptop"
var display = g_form.getDisplayBox('variables.item_type').value;

// Avoid - Shows "laptop_dell_001"
var internal = g_form.getValue('variables.item_type');
```

### 3. Handle Empty Values Gracefully

```javascript
var category = g_form.getDisplayBox('variables.category');
var categoryValue = category ? category.value : '';

if (categoryValue) {
    // Use the value
}
```

### 4. Use Try-Catch for Error Handling

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    try {
        // Your logic here
    } catch (e) {
        console.error('Error updating description: ' + e.message);
    }
}
```

### 5. Keep Descriptions Concise

- Aim for 80 characters or less
- Use abbreviations where appropriate
- Front-load most important information

### 6. Document Your Implementation

Add comments in your script:

```javascript
// Purpose: Updates RITM description for Hardware Request catalogue item
// Variables used: item_type, quantity
// Format: "[Item Type] Request (Qty: [X])"
```

### 7. Test Across All Browsers

Test in:
- Chrome
- Firefox
- Safari
- Edge

### 8. Consider Accessibility

- Ensure screen readers can detect the change
- Test with keyboard navigation only
- Verify description makes sense out of context

### 9. Use Consistent Naming Conventions

Establish a pattern across all catalogue items:

- Hardware: "Hardware - [Type]"
- Software: "Software - [Product] - [License]"
- Access: "Access Request - [System]"
- Facilities: "Facilities - [Type] - [Location]"

### 10. Version Control Your Scripts

- Keep copies of your scripts in this repository
- Document changes in commit messages
- Test in sub-production before deploying to production

---

## Advanced Scenarios

### Scenario 1: Conditional Logic Based on User Role

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    var choiceValue = g_form.getDisplayBox('variables.item_type').value;
    var user = g_user;

    var prefix = 'Standard';
    if (user.hasRole('vip')) {
        prefix = 'VIP';
    }

    var newDescription = prefix + ' - ' + choiceValue;
    g_form.setValue('short_description', newDescription);
}
```

### Scenario 2: Include Request Number

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    var requestNumber = g_form.getValue('number');
    var choiceValue = g_form.getDisplayBox('variables.item_type').value;

    var newDescription = requestNumber + ' - ' + choiceValue;
    g_form.setValue('short_description', newDescription);
}
```

### Scenario 3: Append to Existing Description

```javascript
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    var currentDesc = g_form.getValue('short_description');
    var choiceValue = g_form.getDisplayBox('variables.item_type').value;

    // Only append if choice value not already in description
    if (currentDesc.indexOf(choiceValue) === -1) {
        var newDescription = currentDesc + ' - ' + choiceValue;
        g_form.setValue('short_description', newDescription);
    }
}
```

---

## Related Resources

- [ServiceNow Client Script Documentation](https://docs.servicenow.com/)
- [GlideForm API Reference](https://developer.servicenow.com/dev.do#!/reference/api/latest/client/c_GlideFormAPI)
- [Service Catalog Variables Guide](https://docs.servicenow.com/bundle/latest/page/product/service-catalog-management/concept/c_ServiceCatalogVariables.html)

---

## Support

For questions or issues:
1. Check the [Troubleshooting](#troubleshooting) section
2. Review browser console for JavaScript errors
3. Verify configuration matches [Implementation Steps](#implementation-steps)
4. Test with Example 1 (simplest scenario) first

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-01-14 | Initial implementation guide |

---

## License

This implementation guide is provided as-is for use in ServiceNow environments.
