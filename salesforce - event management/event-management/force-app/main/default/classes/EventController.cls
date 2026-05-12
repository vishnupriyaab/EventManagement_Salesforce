public with sharing class EventController {
    @AuraEnabled
    public static Event__c createEvent(Event__c evt) {
        if (evt == null) {
            throw new AuraHandledException('Event object is null.');
        }

        if (String.isBlank(evt.Name) || evt.Date__c == null) {
            throw new AuraHandledException('Event Name and Date are required.');
        }
        try {
            insert evt;
            return [
                SELECT Id, Name, Date__c, Description__c
                FROM Event__c
                WHERE Id = :evt.Id
            ];
        } catch (DmlException e) { 
            throw new AuraHandledException('Error creating event: ' + e.getMessage());
        }
    }

    @AuraEnabled
    public static void deleteEvent(Id eventId) {
        if (eventId == null) {
            throw new AuraHandledException('Event ID is required for deletion.');
        }
        try {
            Event__c eventToDelete = [SELECT Id FROM Event__c WHERE Id = :eventId LIMIT 1];
            delete eventToDelete;
        } catch (QueryException qe) {
            throw new AuraHandledException('Event not found with provided ID.');
        } catch (DmlException e) {
            throw new AuraHandledException('Error deleting event: ' + e.getMessage());
        }
    }

    @AuraEnabled
    public static Event__c updateEvent(Event__c evt) {
        if (evt == null || evt.Id == null) {
            throw new AuraHandledException('Event ID is required for updating.');
        }
        try {
            update evt;
            return [
                SELECT Id, Name, Date__c, Description__c
                FROM Event__c
                WHERE Id = :evt.Id
            ];
        } catch (DmlException e) {
            throw new AuraHandledException('Error updating event: ' + e.getMessage());
        }
    }

    @AuraEnabled
    public static List<Event__c> getEventsWithAttendees(){
        try {
            return [
                SELECT Id, Name, Date__c, Description__c, 
                    (SELECT Id, Name, Email__c, Phone__c FROM Attendee__r)
                FROM Event__c
                ORDER BY CreatedDate DESC
            ];
        } catch (Exception e) {
            throw new AuraHandledException('Error fetching events with attendees: ' + e.getMessage());
        }
    }

    @AuraEnabled
    public static Event__c createEventWithAttendees(Event__c evt, List<Attendee__c> attendees){
        if(evt == null || String.isBlank(evt.Name) || evt.Date__c == null){
            throw new AuraHandledException('Event Name and Date are required');
        }

        try {
            insert evt;
            if (attendees != null && !attendees.isEmpty()) {
                for (Attendee__c attendee : attendees) {
                    attendee.Event__c = evt.Id;
                }
                insert attendees;
            }
            return [
                SELECT Id, Name, Date__c, Description__c,
                    (SELECT Id, Name, Email__c, Phone__c FROM Attendee__r)
                FROM Event__c
                WHERE Id = :evt.Id
            ];

        } catch (DmlException e) {
            throw new AuraHandledException('Error creating event with attendees: ' + e.getMessage());
        }
    }
}