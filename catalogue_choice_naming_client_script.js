/**
 * ServiceNow Client Script - Update RITM Short Description Based on Choice Selection
 *
 * Purpose: Dynamically updates the Request Item (RITM) short description when a user
 *          selects a value from a choice field on the catalogue item form.
 *
 * Script Type: Client Script (onChange)
 * Table: sc_req_item (Request Item)
 * Type: onChange
 * Field Name: variables.[your_choice_variable_name] (e.g., variables.item_type)
 * Active: true
 *
 * ==================================================================================
 * HOW TO IMPLEMENT IN SERVICENOW:
 * ==================================================================================
 *
 * 1. Navigate to: System Definition > Client Scripts
 * 2. Click "New" to create a new Client Script
 * 3. Fill in the following fields:
 *    - Name: "Update RITM Name on Choice Selection"
 *    - Table: sc_req_item
 *    - UI Type: Desktop (or All for both Desktop and Mobile)
 *    - Type: onChange
 *    - Field name: variables.[your_choice_variable_name]
 *    - Active: checked
 *    - Description: "Updates short_description when choice field changes"
 * 4. Paste the appropriate script from below into the Script field
 * 5. Click "Submit" to save
 *
 * ==================================================================================
 */

// ==================================================================================
// EXAMPLE 1: SIMPLE CHOICE REPLACEMENT
// ==================================================================================
// Use Case: Replace the entire short description with a template based on choice
// Example: "Hardware Request - Laptop" when "Laptop" is selected

function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    // Get the display value of the selected choice
    var choiceValue = g_form.getDisplayBox('variables.item_type').value;

    // Update the short description
    var newDescription = 'Hardware Request - ' + choiceValue;
    g_form.setValue('short_description', newDescription);
}

// ==================================================================================
// EXAMPLE 2: CONDITIONAL NAMING BASED ON MULTIPLE CHOICES
// ==================================================================================
// Use Case: Build description from multiple choice fields
// Example: "Software - Microsoft Office - Standard License"

function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    // Get values from multiple choice fields
    var category = g_form.getDisplayBox('variables.software_category').value;
    var product = g_form.getDisplayBox('variables.product_name').value;
    var licenseType = g_form.getDisplayBox('variables.license_type').value;

    // Build the description only if all required fields are filled
    if (category && product) {
        var description = category + ' - ' + product;

        // Add license type if available
        if (licenseType) {
            description += ' - ' + licenseType;
        }

        g_form.setValue('short_description', description);
    }
}

// ==================================================================================
// EXAMPLE 3: MAPPING CHOICE VALUES TO CUSTOM DESCRIPTIONS
// ==================================================================================
// Use Case: Use a lookup object to map choice values to specific descriptions
// Example: Map internal codes to user-friendly descriptions

function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    // Define mapping between choice values and descriptions
    var descriptionMap = {
        'laptop': 'New Laptop Request',
        'desktop': 'New Desktop Computer Request',
        'monitor': 'Additional Monitor Request',
        'keyboard': 'Keyboard Replacement Request',
        'mouse': 'Mouse Replacement Request',
        'docking_station': 'Docking Station Request'
    };

    // Get the actual value (not display value)
    var choiceValue = newValue;

    // Look up the description or use a default
    var description = descriptionMap[choiceValue] || 'Hardware Request - ' + g_form.getDisplayBox('variables.item_type').value;

    g_form.setValue('short_description', description);
}

// ==================================================================================
// EXAMPLE 4: PRESERVE EXISTING DESCRIPTION PREFIX
// ==================================================================================
// Use Case: Keep a prefix and only update the suffix based on choice
// Example: "REQ123456 - Laptop" (preserves the REQ number)

function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    // Get current short description
    var currentDescription = g_form.getValue('short_description');

    // Get the display value of the selected choice
    var choiceValue = g_form.getDisplayBox('variables.item_type').value;

    // Check if there's an existing prefix (e.g., REQ number or other identifier)
    var prefix = '';
    if (currentDescription && currentDescription.indexOf(' - ') > 0) {
        prefix = currentDescription.substring(0, currentDescription.indexOf(' - ') + 3);
    }

    // Update description preserving the prefix
    var newDescription = prefix + choiceValue;
    g_form.setValue('short_description', newDescription);
}

// ==================================================================================
// EXAMPLE 5: COMPREHENSIVE - WITH MULTIPLE FIELDS AND VALIDATION
// ==================================================================================
// Use Case: Enterprise-grade implementation with error handling and multiple fields
// Example: "IT Service - Software Installation - Adobe Acrobat Pro"

function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    // Exit early if form is loading or value is empty
    if (isLoading || newValue === '') {
        return;
    }

    try {
        // Define the variable names used in your catalogue item
        var variables = {
            serviceType: 'variables.service_type',      // e.g., "IT Service", "Facilities", "HR"
            requestType: 'variables.request_type',      // e.g., "New Request", "Change", "Support"
            itemName: 'variables.item_name'             // e.g., "Laptop", "Office Move", "Onboarding"
        };

        // Get display values from the form
        var serviceType = g_form.getDisplayBox(variables.serviceType) ?
                         g_form.getDisplayBox(variables.serviceType).value : '';
        var requestType = g_form.getDisplayBox(variables.requestType) ?
                         g_form.getDisplayBox(variables.requestType).value : '';
        var itemName = g_form.getDisplayBox(variables.itemName) ?
                      g_form.getDisplayBox(variables.itemName).value : '';

        // Build description array (only include non-empty values)
        var descriptionParts = [];

        if (serviceType) {
            descriptionParts.push(serviceType);
        }

        if (requestType) {
            descriptionParts.push(requestType);
        }

        if (itemName) {
            descriptionParts.push(itemName);
        }

        // Join parts with separator, or use default if nothing selected
        var newDescription = descriptionParts.length > 0 ?
                            descriptionParts.join(' - ') :
                            'Service Catalog Request';

        // Update the short description
        g_form.setValue('short_description', newDescription);

    } catch (e) {
        // Log error for debugging (visible in browser console)
        console.error('Error updating short description: ' + e.message);
    }
}

// ==================================================================================
// EXAMPLE 6: WITH USER CONTEXT
// ==================================================================================
// Use Case: Include user information in the description
// Example: "John Doe - Laptop Request"

function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    // Get the display value of the selected choice
    var choiceValue = g_form.getDisplayBox('variables.item_type').value;

    // Get requested for user name
    var requestedFor = g_form.getDisplayBox('requested_for').value;

    // Build description with user context
    var newDescription = requestedFor + ' - ' + choiceValue;

    g_form.setValue('short_description', newDescription);
}

// ==================================================================================
// EXAMPLE 7: QUANTITY-AWARE NAMING
// ==================================================================================
// Use Case: Include quantity in the description
// Example: "Laptop Request (Qty: 3)"

function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || newValue === '') {
        return;
    }

    // Get the display value of the selected choice
    var choiceValue = g_form.getDisplayBox('variables.item_type').value;

    // Get quantity if available
    var quantity = g_form.getValue('variables.quantity');

    // Build description
    var newDescription = choiceValue + ' Request';

    if (quantity && quantity > 1) {
        newDescription += ' (Qty: ' + quantity + ')';
    }

    g_form.setValue('short_description', newDescription);
}
