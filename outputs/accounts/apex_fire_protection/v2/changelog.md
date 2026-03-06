# Changelog: Apex Fire Protection
**From:** v1 → **To:** v2
**Changes:** 18

### business_hours.days
- Action: added
- Old: null
- New: "Monday through Friday"

### business_hours.start
- Action: added
- Old: null
- New: "7:00 AM"

### business_hours.end
- Action: added
- Old: null
- New: "5:00 PM"

### business_hours.timezone
- Action: added
- Old: null
- New: "Central Time"

### office_address
- Action: added
- Old: null
- New: "4820 Industrial Boulevard, Suite 300, Houston, TX 77015"

### services_supported
- Action: updated
- Old: ["fire sprinkler system installations","fire sprinkler system inspections","fire sprinkler system repairs","fire sprinkler system maintenance","head replacements","system modifications","flow test issues"]
- New: ["fire sprinkler system installation","fire sprinkler inspections (wet, dry, pre-action, and deluge systems)","sprinkler head replacements","fire pump testing and certification","backflow preventer testing","fire alarm system inspections (coordination only)","system modifications and tenant improvements","flow tests and hydrostatic tests","fire extinguisher inspections"]

### emergency_definition
- Action: updated
- Old: ["sprinkler head busted and water pouring everywhere","pipe burst","system actively leaking"]
- New: ["broken sprinkler head actively spraying water","fire sprinkler system impaired (e.g., valve shut, no fire protection)","pipe burst in sprinkler system","fire alarm going off with suspected sprinkler system issue"]

### emergency_routing_rules.who_to_call
- Action: updated
- Old: ["Mike Torres (first point of contact)","on-call technicians (manual coordination by Mike)"]
- New: ["on-call technician (dynamic number)","Mike Torres (713-555-0198)","Frank Delgado (713-555-0234)"]

### emergency_routing_rules.order
- Action: updated
- Old: "Mike Torres first, then manual outreach to on-call technicians"
- New: "On-call technician first, then Mike Torres, then Frank Delgado"

### emergency_routing_rules.fallback
- Action: added
- Old: null
- New: "Take caller's info and promise a callback within 10 minutes"

### non_emergency_routing_rules
- Action: updated
- Old: "All calls go to Jenny, who then manually sorts and dispatches them."
- New: "During business hours: Inspections and reporting questions to Frank Delgado (ext 102 or cell). New project bids and quotes to Mike Torres. Existing service tickets, scheduling, and general inquiries to Jenny Martinez (ext 101). Clara should collect caller's name, company, phone, property, and brief description. After hours: Collect caller's name, company, phone, property, issue, and promise a callback next business day by 10 AM."

### call_transfer_rules.timeout_seconds
- Action: added
- Old: null
- New: 30

### call_transfer_rules.retries
- Action: added
- Old: null
- New: 1

### integration_constraints
- Action: updated
- Old: ["ServiceTrade (for inspection workflow, deficiency tracking, reporting, proposals)"]
- New: ["ServiceTrade (for inspection workflow, deficiency tracking, reporting, proposals)","Clara must NEVER create inspection jobs in ServiceTrade","ServiceTrade (service calls can be logged)"]

### after_hours_flow_summary
- Action: updated
- Old: "Mike Torres receives all after-hours calls on his cell. For emergencies, he manually attempts to contact on-call technicians from a rotating schedule, often struggling to remember who is on call."
- New: "For emergencies, Clara will automatically route to the on-call technician, then Mike Torres, then Frank Delgado, with a 30-second timeout and one retry per person. If no one answers, Clara will take caller info and promise a 10-minute callback. For non-emergencies, Clara will collect caller details and promise a callback by 10 AM the next business day. After-hours greeting: \"Thank you for calling Apex Fire Protection. Our office is currently closed. Our business hours are Monday through Friday, 7 AM to 5 PM Central Time. If this is a fire protection emergency, please stay on the line.\""

### office_hours_flow_summary
- Action: updated
- Old: "Jenny handles all incoming calls, dispatch, scheduling inspections, and paperwork. Calls often go to voicemail when she is busy. She manually sorts and routes calls."
- New: "Clara will handle all incoming calls, collecting caller information (name, company, phone, property, description). She will route calls based on type: inspections/reporting to Frank Delgado, new project bids/quotes to Mike Torres, and existing service tickets/scheduling/general inquiries to Jenny Martinez. Office hours greeting: \"Thank you for calling Apex Fire Protection, this is Clara. How can I help you?\""

### questions_or_unknowns
- Action: updated
- Old: ["Exact business hours (days, start, end) are not specified.","Business hours timezone is not specified.","Specific office address is not provided.","Desired automated emergency routing order and fallback rules are not specified.","Desired non-emergency routing rules (e.g., inspection reports to Frank, new installation bids to Mike) are mentioned but not yet configured as rules.","Specific on-call rotation schedule details are not provided."]
- New: ["Specific on-call rotation schedule details are not provided (Clara needs a mechanism to receive the weekly on-call number)."]

### notes
- Action: updated
- Old: "Apex Fire Protection is a commercial fire sprinkler company in Houston. They struggle with call handling, especially after-hours emergencies which go to the owner, Mike. During business hours, Jenny is overwhelmed. They use ServiceTrade. They are looking for automation for call routing and emergency handling."
- New: "Apex Fire Protection is a commercial fire sprinkler company in Houston, located at 4820 Industrial Boulevard, Suite 300, Houston, TX 77015. They operate Monday-Friday, 7 AM - 5 PM Central Time. They are implementing Clara to automate call handling, especially for after-hours emergencies and to streamline business hours routing. Key updates include detailed emergency routing (on-call tech -> Mike -> Frank), specific non-emergency routing rules, and a critical constraint that Clara must NEVER create inspection jobs in ServiceTrade. VIP accounts (e.g., Greystar, CBRE) should be noted and prioritized. Standard greeting messages for both business and after-hours have been defined."

