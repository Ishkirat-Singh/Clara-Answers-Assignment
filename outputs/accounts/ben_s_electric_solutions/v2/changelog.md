# Changelog: Ben's Electric Solutions Team
**From:** v1 → **To:** v2
**Changes:** 19

### company_name
- Action: updated
- Old: "Ben's Electric Solutions"
- New: "Ben's Electric Solutions Team"

### business_hours.days
- Action: added
- Old: null
- New: "Monday through Friday"

### business_hours.start
- Action: updated
- Old: "8am"
- New: "7:00 AM"

### business_hours.end
- Action: added
- Old: null
- New: "5:00 PM"

### business_hours.timezone
- Action: added
- Old: null
- New: "America/Edmonton"

### office_address
- Action: added
- Old: null
- New: "123 Electrical Avenue, Calgary, AB T2P 1A1"

### services_supported
- Action: updated
- Old: ["electrician","service calls","small jobs","odd jobs","renovations","troubleshooting","new custom home projects","tenant infill","tenant improvement","EV chargers","hot tub hookups","panel changes","service maintenance","outlet replacements","aluminum wiring mitigation","fixture replacement","generator connection/installation","lighting upgrades"]
- New: ["panel upgrades","electrical inspections","lighting installations (residential and commercial)","troubleshooting and diagnostics","outlet and switch installations","ceiling fan installations","EV charger installations","knob-and-tube rewiring","emergency electrical repairs","commercial work (warehouse and office wiring)"]

### emergency_definition
- Action: updated
- Old: ["pumps go down","emergency calls for regular property managers and general contractors"]
- New: ["sparking electrical panel","smoke or fire risk from electrical","someone completely without power especially in winter","exposed or downed wires","commercial client full power outage affecting business operations","water near electrical (e.g., flooded basement with panel down there)"]

### emergency_routing_rules.who_to_call
- Action: updated
- Old: ["Ben"]
- New: ["Ben (403-870-8494)","Dave (403-555-0142)"]

### emergency_routing_rules.order
- Action: added
- Old: null
- New: "Ben first, then Dave"

### emergency_routing_rules.fallback
- Action: added
- Old: null
- New: "Collect caller's name, number, address, and emergency description; promise callback within 15 minutes"

### non_emergency_routing_rules
- Action: updated
- Old: "Clara answers, takes information, summarizes, and provides notifications (email/text) to Ben or team members. Ben can then assign calls from the dashboard. Clara can screen calls and filter out sales calls. Specific numbers can be configured to bypass screening and ring Ben directly."
- New: "During business hours, Clara collects name, number, and brief description of need, then informs caller Ben will call back within the hour or by end of business day. After hours, Clara collects name, number, and brief description of need, then informs caller someone will get back to them the next business day. Clara should NOT give any quotes or estimates. If someone mentions they were referred by a previous customer, Clara should make a note of who referred them."

### call_transfer_rules.timeout_seconds
- Action: added
- Old: null
- New: 45

### call_transfer_rules.retries
- Action: added
- Old: null
- New: 1

### call_transfer_rules.failure_message
- Action: added
- Old: null
- New: "Collect caller's name, number, address, and emergency description; promise callback within 15 minutes"

### integration_constraints
- Action: updated
- Old: ["Jobber (CRM) - integration in process/coming soon","QuickBooks (accounting) - invoicing through Jobber, Clara can integrate with accounting systems"]
- New: ["Jobber (CRM) - integration in process/coming soon. Clara should never create or modify jobs in Jobber; job creation is manual after review.","QuickBooks (accounting) - invoicing through Jobber, Clara can integrate with accounting systems"]

### after_hours_flow_summary
- Action: updated
- Old: "Clara takes calls 24/7. If Ben is unavailable, calls are taken, and jobs are scheduled for the next business day (e.g., after 8am). During holidays, Clara books appointments for when the office reopens. Emergency calls are routed directly to Ben."
- New: "Clara takes calls 24/7. Greeting: \"Thank you for calling Ben's Electric Solutions Team. Our office is currently closed. Our regular hours are Monday through Friday, 7 AM to 5 PM Mountain Time. If this is an electrical emergency, please stay on the line.\" If Ben is unavailable, calls are taken, and jobs are scheduled for the next business day (e.g., after 8am). During holidays, Clara books appointments for when the office reopens. Emergency calls are routed directly to Ben."

### office_hours_flow_summary
- Action: updated
- Old: "Clara acts as a receptionist, handling calls, understanding problems, and booking meetings/assessments. It can handle multiple calls simultaneously, speak different languages, and filter out irrelevant calls (e.g., sales). Clara captures call intent, provides email/text summaries, and populates a dashboard for Ben to review and assign jobs. Clara can ask probing questions and perform smart escalations to specific team members based on call type. Clara can suggest appointment times but does not automatically confirm field appointments due to variable job durations."
- New: "Clara acts as a receptionist. Greeting: \"Thank you for calling Ben's Electric Solutions Team, this is Clara speaking. How can I help you today?\" Clara handles calls, understanding problems, and booking meetings/assessments. It can handle multiple calls simultaneously, speak different languages, and filter out irrelevant calls (e.g., sales). Clara captures call intent, provides email/text summaries, and populates a dashboard for Ben to review and assign jobs. Clara can ask probing questions and perform smart escalations to specific team members based on call type. Clara can suggest appointment times but does not automatically confirm field appointments due to variable job durations."

### notes
- Action: updated
- Old: "Ben's Electric Solutions is an electrical contractor with 30 years of experience, running his own business for 8 years. He's looking to grow, currently has 3 journeymen, 1 apprentice, and uses 2 subcontractors, with a new operations manager/estimator joining. He uses Jobber for CRM and QuickBooks for accounting. He is interested in Clara Answers to handle call volume, screen calls, and manage after-hours inquiries, especially given his current role as the primary call handler and emergency contact. He agreed to a 3-month starter plan for Clara Answers."
- New: "Ben's Electric Solutions is an electrical contractor with 30 years of experience, running his own business for 8 years. He's looking to grow, currently has 3 journeymen, 1 apprentice, and uses 2 subcontractors, with a new operations manager/estimator joining. He uses Jobber for CRM and QuickBooks for accounting. He is interested in Clara Answers to handle call volume, screen calls, and manage after-hours inquiries, especially given his current role as the primary call handler and emergency contact. He agreed to a 3-month starter plan for Clara Answers. New specific call handling rules were added: Clara should NOT give any quotes or estimates, and if a caller mentions a referral, Clara should make a note of the referral source. The constraint for Jobber integration was clarified: Clara should never create or modify jobs in Jobber. Clara will be configured and ready for testing by tomorrow."

