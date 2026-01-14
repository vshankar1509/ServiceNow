# ServiceNow Queries - Closed RITM with Open SLA

This document contains various queries and encoded query strings for identifying closed RITMs with open SLAs.

## Table of Contents

1. [Encoded Queries](#encoded-queries)
2. [Direct GlideRecord Queries](#direct-gliderecord-queries)
3. [List View Filters](#list-view-filters)
4. [Advanced Queries](#advanced-queries)

---

## Encoded Queries

### Find Closed RITMs (sc_req_item table)

**Filter for Closed RITMs:**
```
state=3^ORstate=4
```

**Description:**
- `state=3` → Closed Complete
- `state=4` → Closed Incomplete

**URL:**
```
https://<instance>.service-now.com/sc_req_item_list.do?sysparm_query=state=3^ORstate=4
```

---

### Find Open SLAs (task_sla table)

**Filter for Open/Active SLAs:**
```
active=true^stage!=completed^stage!=cancelled
```

**Description:**
- `active=true` → SLA is still active
- `stage!=completed` → Not in completed stage
- `stage!=cancelled` → Not in cancelled stage

**URL:**
```
https://<instance>.service-now.com/task_sla_list.do?sysparm_query=active=true^stage!=completed^stage!=cancelled
```

---

### Find Open SLAs for Closed RITMs

**Combined Filter (on task_sla table):**
```
active=true^stage!=completed^stage!=cancelled^task.state=3^ORtask.state=4
```

**Description:**
This query joins the task_sla table with the sc_req_item table (through the 'task' reference field) to find SLAs that are:
- Active
- Not completed or cancelled
- Associated with a RITM in state 3 (Closed Complete) OR state 4 (Closed Incomplete)

**URL:**
```
https://<instance>.service-now.com/task_sla_list.do?sysparm_query=active=true^stage!=completed^stage!=cancelled^task.state=3^ORtask.state=4
```

---

## Direct GlideRecord Queries

### Simple Query for Closed RITMs

```javascript
var gr = new GlideRecord('sc_req_item');
gr.addQuery('state', 'IN', '3,4');
gr.query();
while (gr.next()) {
    gs.info('RITM: ' + gr.number + ' - State: ' + gr.getDisplayValue('state'));
}
```

---

### Query Open SLAs for Specific RITM

```javascript
var ritmSysId = 'YOUR_RITM_SYS_ID_HERE';

var slaGR = new GlideRecord('task_sla');
slaGR.addQuery('task', ritmSysId);
slaGR.addQuery('stage', '!=', 'completed');
slaGR.addQuery('stage', '!=', 'cancelled');
slaGR.addQuery('active', true);
slaGR.query();

gs.info('Open SLAs for RITM: ' + slaGR.getRowCount());
while (slaGR.next()) {
    gs.info('SLA: ' + slaGR.getDisplayValue('sla') + ' - Stage: ' + slaGR.getDisplayValue('stage'));
}
```

---

### Count Closed RITMs with Open SLAs

```javascript
var count = 0;
var gr = new GlideRecord('sc_req_item');
gr.addQuery('state', 'IN', '3,4');
gr.query();

while (gr.next()) {
    var sla = new GlideRecord('task_sla');
    sla.addQuery('task', gr.sys_id);
    sla.addQuery('stage', '!=', 'completed');
    sla.addQuery('stage', '!=', 'cancelled');
    sla.addQuery('active', true);
    sla.query();

    if (sla.hasNext()) {
        count++;
    }
}

gs.info('Total Closed RITMs with Open SLAs: ' + count);
```

---

## List View Filters

### Create a Custom List View

1. Navigate to **Self-Service > Service Catalog > Request Items**
2. Right-click on the list header and select **Create new filter**
3. Use one of these filter configurations:

#### Filter 1: Closed RITMs Only
- **Field:** State
- **Operator:** is one of
- **Values:** Closed Complete, Closed Incomplete

#### Filter 2: RITMs with Open SLAs
- **Field:** State
- **Operator:** is one of
- **Values:** Closed Complete, Closed Incomplete
- **AND**
- **Field:** SLAs (Related List)
- **Operator:** is not empty

---

## Advanced Queries

### RITMs Closed in Last 30 Days with Open SLAs

```javascript
var gr = new GlideRecord('sc_req_item');
gr.addQuery('state', 'IN', '3,4');
gr.addQuery('closed_at', '>=', gs.daysAgo(30));
gr.query();

gs.info('Checking RITMs closed in last 30 days...');
var count = 0;

while (gr.next()) {
    var sla = new GlideRecord('task_sla');
    sla.addQuery('task', gr.sys_id);
    sla.addQuery('stage', '!=', 'completed');
    sla.addQuery('stage', '!=', 'cancelled');
    sla.addQuery('active', true);
    sla.query();

    if (sla.hasNext()) {
        count++;
        gs.info('RITM ' + gr.number + ' closed on ' + gr.closed_at + ' has ' + sla.getRowCount() + ' open SLA(s)');
    }
}

gs.info('Total: ' + count);
```

---

### RITMs with Breached Open SLAs

```javascript
var gr = new GlideRecord('sc_req_item');
gr.addQuery('state', 'IN', '3,4');
gr.query();

var count = 0;

while (gr.next()) {
    var sla = new GlideRecord('task_sla');
    sla.addQuery('task', gr.sys_id);
    sla.addQuery('stage', '!=', 'completed');
    sla.addQuery('stage', '!=', 'cancelled');
    sla.addQuery('active', true);
    sla.addQuery('has_breached', true); // Only breached SLAs
    sla.query();

    if (sla.hasNext()) {
        count++;
        gs.info('*** CRITICAL: RITM ' + gr.number + ' is closed but has BREACHED SLA(s) ***');
        while (sla.next()) {
            gs.info('   - SLA: ' + sla.getDisplayValue('sla') + ' breached at: ' + sla.breach_time);
        }
    }
}

gs.info('Total RITMs with breached open SLAs: ' + count);
```

---

### Export Results to CSV Format

```javascript
var results = [];
var gr = new GlideRecord('sc_req_item');
gr.addQuery('state', 'IN', '3,4');
gr.query();

gs.info('RITM Number,State,Closed At,Closed By,Open SLAs Count,SLA Names');

while (gr.next()) {
    var sla = new GlideRecord('task_sla');
    sla.addQuery('task', gr.sys_id);
    sla.addQuery('stage', '!=', 'completed');
    sla.addQuery('stage', '!=', 'cancelled');
    sla.addQuery('active', true);
    sla.query();

    if (sla.hasNext()) {
        var slaNames = [];
        while (sla.next()) {
            slaNames.push(sla.getDisplayValue('sla'));
        }

        gs.info(
            gr.number + ',' +
            gr.getDisplayValue('state') + ',' +
            gr.closed_at + ',' +
            gr.getDisplayValue('closed_by') + ',' +
            slaNames.length + ',' +
            slaNames.join('; ')
        );
    }
}
```

---

## Query Parameters Explanation

### RITM States

| State Value | Display Name | Description |
|-------------|--------------|-------------|
| 1 | Open | Request Item is open |
| 2 | Work in Progress | Being worked on |
| 3 | Closed Complete | Successfully completed |
| 4 | Closed Incomplete | Closed without completion |
| 7 | Closed Cancelled | Cancelled |

### SLA Stages

| Stage | Description |
|-------|-------------|
| in_progress | SLA is actively running |
| paused | SLA is paused |
| completed | SLA has been completed |
| cancelled | SLA was cancelled |

### SLA Fields

- **active**: Boolean indicating if SLA is currently active
- **has_breached**: Boolean indicating if SLA has breached
- **breach_time**: DateTime when SLA breached or will breach
- **business_percentage**: Percentage of time elapsed
- **stage**: Current stage of the SLA
- **task**: Reference to the task (RITM) record

---

## Performance Tips

1. **Limit Date Range**: Add `closed_at` filters to reduce records scanned
2. **Index Fields**: Ensure `state` and `closed_at` fields are indexed
3. **Batch Processing**: Process large result sets in batches
4. **Scheduled Jobs**: Run as scheduled jobs during off-peak hours

## Notes

- Replace `<instance>` with your ServiceNow instance name
- Adjust queries based on your instance configuration
- Some fields may vary based on ServiceNow version
- Test in sub-production before running in production
