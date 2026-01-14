/**
 * ServiceNow Script: Fix Closed RITM with Open SLA
 *
 * Purpose: Automatically closes SLA records that are still open for RITMs
 *          that are in a Closed state.
 *
 * WARNING: This script MODIFIES data. Use with caution!
 *
 * Recommended Usage:
 * 1. First run find_closed_ritm_open_sla.js to identify issues
 * 2. Review the results carefully
 * 3. Test this script in a SUB-PRODUCTION environment first
 * 4. Set DRY_RUN to false only when ready to make changes
 *
 * Tables Modified:
 * - task_sla: Task SLA table (SLAs will be set to 'completed' or 'cancelled')
 *
 * Usage: Run this script in ServiceNow Scripts - Background
 */

(function fixClosedRITMWithOpenSLA() {

    // ============================================
    // CONFIGURATION
    // ============================================

    // Set to true to see what would be changed without making actual changes
    var DRY_RUN = true;

    // Choose how to close the SLA:
    // 'completed' - Mark SLA as completed (default)
    // 'cancelled' - Mark SLA as cancelled
    var CLOSE_METHOD = 'completed';

    // Only process RITMs closed within this many days (0 = all)
    var DAYS_BACK = 0;

    // ============================================
    // SCRIPT EXECUTION
    // ============================================

    var fixedCount = 0;
    var slaCount = 0;
    var results = [];

    gs.info('=== Starting Fix for Closed RITMs with Open SLAs ===');
    gs.info('DRY RUN MODE: ' + DRY_RUN);
    gs.info('CLOSE METHOD: ' + CLOSE_METHOD);
    if (DAYS_BACK > 0) {
        gs.info('LIMITING TO RITMS CLOSED IN LAST ' + DAYS_BACK + ' DAYS');
    }
    gs.info('');

    if (DRY_RUN) {
        gs.warn('*** DRY RUN MODE - NO CHANGES WILL BE MADE ***');
        gs.warn('*** Set DRY_RUN = false to apply fixes ***');
        gs.info('');
    }

    // Query for closed RITM records
    var ritmGR = new GlideRecord('sc_req_item');
    ritmGR.addQuery('state', 'IN', '3,4'); // Closed states

    if (DAYS_BACK > 0) {
        ritmGR.addQuery('closed_at', '>=', gs.daysAgo(DAYS_BACK));
    }

    ritmGR.query();

    gs.info('Total Closed RITMs to check: ' + ritmGR.getRowCount());

    while (ritmGR.next()) {

        // For each closed RITM, check if it has any open SLAs
        var slaGR = new GlideRecord('task_sla');
        slaGR.addQuery('task', ritmGR.sys_id);
        slaGR.addQuery('stage', '!=', 'completed');
        slaGR.addQuery('stage', '!=', 'cancelled');
        slaGR.addQuery('active', true);
        slaGR.query();

        if (slaGR.hasNext()) {
            fixedCount++;

            var ritmInfo = {
                ritm_number: ritmGR.getValue('number'),
                ritm_sys_id: ritmGR.getValue('sys_id'),
                ritm_state: ritmGR.getDisplayValue('state'),
                ritm_closed_at: ritmGR.getValue('closed_at'),
                ritm_closed_by: ritmGR.getDisplayValue('closed_by'),
                slas_fixed: []
            };

            gs.info('Processing: RITM ' + ritmInfo.ritm_number);
            gs.info('   State: ' + ritmInfo.ritm_state);
            gs.info('   Closed: ' + ritmInfo.ritm_closed_at + ' by ' + ritmInfo.ritm_closed_by);

            // Fix all open SLAs for this RITM
            while (slaGR.next()) {
                slaCount++;

                var slaInfo = {
                    sla_number: slaGR.getValue('number'),
                    sla_sys_id: slaGR.getValue('sys_id'),
                    sla_definition: slaGR.getDisplayValue('sla'),
                    sla_stage_before: slaGR.getDisplayValue('stage'),
                    sla_stage_after: CLOSE_METHOD,
                    was_breached: slaGR.getValue('has_breached')
                };

                gs.info('   -> Fixing SLA: ' + slaInfo.sla_definition + ' (Current Stage: ' + slaInfo.sla_stage_before + ')');

                if (!DRY_RUN) {
                    // Apply the fix
                    slaGR.stage = CLOSE_METHOD;
                    slaGR.active = false;

                    // Set completion time to the RITM's closed time
                    if (CLOSE_METHOD === 'completed') {
                        slaGR.end_time = ritmGR.getValue('closed_at');
                    }

                    // Add a work note explaining the change
                    slaGR.work_notes = 'SLA automatically closed by script because associated RITM ' +
                                       ritmInfo.ritm_number + ' was closed on ' +
                                       ritmInfo.ritm_closed_at;

                    // Update the record
                    if (slaGR.update()) {
                        gs.info('      ✓ SLA updated successfully');
                        slaInfo.success = true;
                    } else {
                        gs.error('      ✗ Failed to update SLA');
                        slaInfo.success = false;
                    }
                } else {
                    gs.info('      [DRY RUN] Would set stage to: ' + CLOSE_METHOD);
                    slaInfo.success = true; // In dry run, assume success
                }

                ritmInfo.slas_fixed.push(slaInfo);
            }

            results.push(ritmInfo);
            gs.info('');
        }
    }

    // Summary Report
    gs.info('=== FIX COMPLETE ===');
    gs.info('Total RITMs Processed: ' + fixedCount);
    gs.info('Total SLAs Fixed: ' + slaCount);
    gs.info('');

    if (DRY_RUN) {
        gs.warn('*** THIS WAS A DRY RUN - NO CHANGES WERE MADE ***');
        gs.warn('*** Set DRY_RUN = false to apply these fixes ***');
        gs.info('');
    }

    if (fixedCount > 0) {
        gs.info('=== DETAILED FIX REPORT ===');
        for (var i = 0; i < results.length; i++) {
            var result = results[i];
            gs.info((i + 1) + '. RITM: ' + result.ritm_number);
            gs.info('   Closed: ' + result.ritm_closed_at + ' (' + result.ritm_state + ')');
            gs.info('   SLAs Fixed: ' + result.slas_fixed.length);

            for (var j = 0; j < result.slas_fixed.length; j++) {
                var sla = result.slas_fixed[j];
                var status = sla.success ? '✓' : '✗';
                gs.info('      ' + status + ' ' + sla.sla_definition);
                gs.info('         Before: ' + sla.sla_stage_before + ' → After: ' + sla.sla_stage_after);
                if (sla.was_breached === 'true') {
                    gs.info('         (SLA had breached)');
                }
            }
            gs.info('');
        }
    } else {
        gs.info('No closed RITMs with open SLAs found. Nothing to fix!');
    }

    return {
        dry_run: DRY_RUN,
        close_method: CLOSE_METHOD,
        ritms_processed: fixedCount,
        slas_fixed: slaCount,
        results: results
    };

})();
