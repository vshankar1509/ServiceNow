/**
 * ServiceNow Script: Find Closed RITM with Open SLA
 *
 * Purpose: Identifies Request Item (RITM) records that are in a Closed state
 *          but still have associated SLA records in an Open state.
 *
 * This scenario can indicate:
 * - SLA workflows that didn't complete properly
 * - Business rules that failed to close SLAs when closing RITMs
 * - Data integrity issues requiring attention
 *
 * Tables Used:
 * - sc_req_item: Service Catalog Request Item table
 * - task_sla: Task SLA table
 *
 * Usage: Run this script in ServiceNow Scripts - Background
 */

(function findClosedRITMWithOpenSLA() {

    var results = [];
    var count = 0;

    // Query for closed RITM records
    // State 3 = Closed Complete, State 4 = Closed Incomplete
    var ritmGR = new GlideRecord('sc_req_item');
    ritmGR.addQuery('state', 'IN', '3,4'); // Closed states
    ritmGR.query();

    gs.info('=== Starting Search for Closed RITMs with Open SLAs ===');
    gs.info('Total Closed RITMs found: ' + ritmGR.getRowCount());

    while (ritmGR.next()) {

        // For each closed RITM, check if it has any open SLAs
        var slaGR = new GlideRecord('task_sla');
        slaGR.addQuery('task', ritmGR.sys_id);
        slaGR.addQuery('stage', '!=', 'completed'); // Not completed
        slaGR.addQuery('stage', '!=', 'cancelled'); // Not cancelled
        slaGR.addQuery('active', true); // Still active
        slaGR.query();

        if (slaGR.hasNext()) {
            count++;

            var ritmInfo = {
                ritm_number: ritmGR.getValue('number'),
                ritm_sys_id: ritmGR.getValue('sys_id'),
                ritm_state: ritmGR.getDisplayValue('state'),
                ritm_short_description: ritmGR.getValue('short_description'),
                ritm_closed_at: ritmGR.getValue('closed_at'),
                ritm_closed_by: ritmGR.getDisplayValue('closed_by'),
                open_slas: []
            };

            // Get all open SLAs for this RITM
            while (slaGR.next()) {
                ritmInfo.open_slas.push({
                    sla_number: slaGR.getValue('number'),
                    sla_sys_id: slaGR.getValue('sys_id'),
                    sla_definition: slaGR.getDisplayValue('sla'),
                    sla_stage: slaGR.getDisplayValue('stage'),
                    sla_has_breached: slaGR.getValue('has_breached'),
                    sla_breach_time: slaGR.getValue('breach_time'),
                    sla_business_percentage: slaGR.getValue('business_percentage')
                });
            }

            results.push(ritmInfo);

            // Log each finding
            gs.info('*** FOUND: RITM ' + ritmInfo.ritm_number + ' is Closed but has ' +
                    ritmInfo.open_slas.length + ' open SLA(s) ***');
            gs.info('   RITM State: ' + ritmInfo.ritm_state);
            gs.info('   Closed At: ' + ritmInfo.ritm_closed_at);
            gs.info('   Closed By: ' + ritmInfo.ritm_closed_by);

            for (var i = 0; i < ritmInfo.open_slas.length; i++) {
                var sla = ritmInfo.open_slas[i];
                gs.info('   -> Open SLA: ' + sla.sla_definition +
                        ' (Stage: ' + sla.stage + ', Breached: ' + sla.sla_has_breached + ')');
            }
            gs.info('');
        }
    }

    // Summary Report
    gs.info('=== SEARCH COMPLETE ===');
    gs.info('Total Closed RITMs with Open SLAs: ' + count);
    gs.info('');

    if (count > 0) {
        gs.info('=== DETAILED RESULTS ===');
        for (var j = 0; j < results.length; j++) {
            var result = results[j];
            gs.info((j + 1) + '. RITM: ' + result.ritm_number + ' (sys_id: ' + result.ritm_sys_id + ')');
            gs.info('   Description: ' + result.ritm_short_description);
            gs.info('   State: ' + result.ritm_state);
            gs.info('   Closed: ' + result.ritm_closed_at + ' by ' + result.ritm_closed_by);
            gs.info('   Open SLAs: ' + result.open_slas.length);

            for (var k = 0; k < result.open_slas.length; k++) {
                var openSla = result.open_slas[k];
                gs.info('      - ' + openSla.sla_definition + ' (Stage: ' + openSla.sla_stage + ')');
            }
            gs.info('');
        }
    } else {
        gs.info('No issues found. All closed RITMs have properly closed SLAs.');
    }

    return {
        total_closed_ritms_checked: ritmGR.getRowCount(),
        ritms_with_open_slas: count,
        results: results
    };

})();
