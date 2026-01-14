/**
 * QUICK REFERENCE TEMPLATE
 * ServiceNow Client Script - Choice-Based RITM Naming
 *
 * COPY THIS TEMPLATE AND CUSTOMIZE FOR YOUR NEEDS
 * ==============================================
 */

// =============================================================================
// STEP 1: IDENTIFY YOUR REQUIREMENTS
// =============================================================================
// Before implementing, answer these questions:
//
// 1. What is the variable name of your choice field?
//    Example: item_type, software_category, request_type
//    Find it at: Service Catalog > Catalog Definitions > Maintain Items > Variables
//
// 2. What format do you want for the short description?
//    Examples:
//    - "Hardware Request - [Choice]"
//    - "[Category] - [Product] - [Type]"
//    - "[User] - [Request Type]"
//
// 3. Do you need to combine multiple fields?
//    - Single field: Use Template A
//    - Multiple fields: Use Template B
//    - Custom mapping: Use Template C

// =============================================================================
// STEP 2: CREATE CLIENT SCRIPT IN SERVICENOW
// =============================================================================
// Navigate to: System Definition > Client Scripts
// Click: New
// Fill in:
//   Name: Update RITM Name on [Field] Change
//   Table: sc_req_item
//   UI Type: Desktop (or All)
//   Type: onChange
//   Field name: variables.[YOUR_VARIABLE_NAME]  <-- IMPORTANT: Replace this
//   Active: ✓
//   Global: ✓
// Then paste one of the templates below into the Script field

// =============================================================================
// TEMPLATE A: SINGLE CHOICE FIELD (MOST COMMON)
// =============================================================================
// Use this when you have ONE choice field that should update the description
//
// CLIENT SCRIPT CONFIGURATION:
// - Field name: variables.[YOUR_VARIABLE_NAME]
//
// CUSTOMIZE THE FOLLOWING:
// 1. Line 40: Replace 'variables.item_type' with your variable name
// 2. Line 43: Customize the description format

function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    // CUSTOMIZE: Replace 'item_type' with your variable name
    var choiceValue = g_form.getDisplayBox('variables.item_type').value;

    // CUSTOMIZE: Change the description format
    var newDescription = 'Hardware Request - ' + choiceValue;

    g_form.setValue('short_description', newDescription);
}

// =============================================================================
// TEMPLATE B: MULTIPLE CHOICE FIELDS
// =============================================================================
// Use this when you need to combine values from multiple choice fields
//
// CLIENT SCRIPT CONFIGURATION:
// - Create separate client scripts for EACH field, all using this same script
// - OR create one script and list all fields comma-separated in "Field name"
//
// CUSTOMIZE THE FOLLOWING:
// 1. Lines 64-66: Replace variable names with your actual variable names
// 2. Line 69-76: Customize the logic for building the description

function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading) {
        return;
    }

    // CUSTOMIZE: Replace these with your variable names
    var field1 = g_form.getDisplayBox('variables.category').value;
    var field2 = g_form.getDisplayBox('variables.product').value;
    var field3 = g_form.getDisplayBox('variables.type').value;

    // CUSTOMIZE: Build description based on which fields are filled
    var description = '';
    if (field1 && field2) {
        description = field1 + ' - ' + field2;
        if (field3) {
            description += ' - ' + field3;
        }
        g_form.setValue('short_description', description);
    }
}

// =============================================================================
// TEMPLATE C: CUSTOM MAPPING
// =============================================================================
// Use this when you want to map specific choice values to predefined descriptions
//
// CLIENT SCRIPT CONFIGURATION:
// - Field name: variables.[YOUR_VARIABLE_NAME]
//
// CUSTOMIZE THE FOLLOWING:
// 1. Lines 95-100: Define your mapping between values and descriptions
// 2. Line 104: Set default description if no mapping found

function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    // CUSTOMIZE: Define your value-to-description mapping
    var descriptionMap = {
        'value1': 'Description for Value 1',
        'value2': 'Description for Value 2',
        'value3': 'Description for Value 3'
    };

    // Look up description based on selected value
    var description = descriptionMap[newValue] || 'Default Description';

    g_form.setValue('short_description', description);
}

// =============================================================================
// TEMPLATE D: WITH ERROR HANDLING (PRODUCTION-READY)
// =============================================================================
// Use this for production environments with robust error handling
//
// CLIENT SCRIPT CONFIGURATION:
// - Field name: variables.[YOUR_VARIABLE_NAME]
//
// CUSTOMIZE THE FOLLOWING:
// 1. Line 122: Replace variable name
// 2. Line 125: Customize description format
// 3. Line 131: Customize error message

function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    try {
        // CUSTOMIZE: Replace with your variable name
        var choiceValue = g_form.getDisplayBox('variables.item_type').value;

        // CUSTOMIZE: Change the description format
        var newDescription = 'Hardware Request - ' + choiceValue;

        g_form.setValue('short_description', newDescription);

    } catch (e) {
        // Log error to console for debugging
        console.error('RITM Naming Error: ' + e.message);
        // Optionally show user-friendly message
        // g_form.addInfoMessage('Unable to update description automatically');
    }
}

// =============================================================================
// COMMON CUSTOMIZATION PATTERNS
// =============================================================================

// PATTERN 1: Include User Name
// ------------------------------
var userName = g_form.getDisplayBox('requested_for').value;
var item = g_form.getDisplayBox('variables.item_type').value;
var description = userName + ' - ' + item + ' Request';

// PATTERN 2: Include Quantity
// ----------------------------
var item = g_form.getDisplayBox('variables.item_type').value;
var qty = g_form.getValue('variables.quantity');
var description = item + ' Request' + (qty > 1 ? ' (Qty: ' + qty + ')' : '');

// PATTERN 3: Include Date
// ------------------------
var item = g_form.getDisplayBox('variables.item_type').value;
var today = new Date().toLocaleDateString();
var description = item + ' Request - ' + today;

// PATTERN 4: Conditional Prefix
// ------------------------------
var item = g_form.getDisplayBox('variables.item_type').value;
var isUrgent = g_form.getValue('variables.urgent') === 'true';
var prefix = isUrgent ? 'URGENT' : 'Standard';
var description = prefix + ' - ' + item + ' Request';

// PATTERN 5: Concatenate Multiple Values
// ---------------------------------------
var parts = [];
var category = g_form.getDisplayBox('variables.category').value;
var type = g_form.getDisplayBox('variables.type').value;
var location = g_form.getDisplayBox('variables.location').value;

if (category) parts.push(category);
if (type) parts.push(type);
if (location) parts.push(location);

var description = parts.join(' - ') || 'Service Request';

// PATTERN 6: Preserve Request Number Prefix
// ------------------------------------------
var current = g_form.getValue('short_description');
var requestNum = g_form.getValue('number');
var item = g_form.getDisplayBox('variables.item_type').value;

// Keep request number if it exists in current description
var prefix = current.startsWith(requestNum) ? requestNum + ' - ' : '';
var description = prefix + item + ' Request';

// =============================================================================
// DEBUGGING TIPS
// =============================================================================
//
// If your script isn't working:
//
// 1. Check Browser Console (F12)
//    - Look for JavaScript errors
//    - Add console.log() statements to debug:
//      console.log('Choice value:', choiceValue);
//
// 2. Verify Variable Names
//    - Variables must be prefixed with 'variables.'
//    - Example: 'variables.item_type' NOT 'item_type'
//
// 3. Check Display Value vs Internal Value
//    - Use getDisplayBox().value for display value (user-friendly)
//    - Use getValue() for internal value (database value)
//
// 4. Test with Simple Script First
//    - Start with Template A
//    - Once working, add complexity
//
// 5. Clear Cache
//    - Clear browser cache
//    - Hard refresh (Ctrl+Shift+R or Cmd+Shift+R)
//
// 6. Check Client Script is Active
//    - Navigate to System Definition > Client Scripts
//    - Verify "Active" checkbox is checked
//
// 7. Verify Field Name Matches
//    - Field name in Client Script must match variable name exactly
//    - Check for typos
//
// =============================================================================
// TESTING CHECKLIST
// =============================================================================
//
// Before deploying to production:
//
// [ ] Script executes when choice field changes
// [ ] Description updates with correct value
// [ ] No JavaScript errors in console
// [ ] Empty/null values handled gracefully
// [ ] Works when changing values multiple times
// [ ] Description persists after form submission
// [ ] RITM record shows correct short_description
// [ ] Tested in all supported browsers
// [ ] Tested on mobile (if applicable)
// [ ] Documented which catalogue items use this script
//
// =============================================================================
