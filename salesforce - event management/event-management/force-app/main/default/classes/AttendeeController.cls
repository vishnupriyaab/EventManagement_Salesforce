public with sharing class AttendeeController {
    
@AuraEnabled
public static Attendee__c addAttendee(Attendee__c attendee) {
    if (attendee == null) {
        throw new AuraHandledException('Attendee object is null.');
    }

    if (String.isBlank(attendee.Name) || attendee.Event__c == null) {
        throw new AuraHandledException('Attendee Name and Event are required.');
    }

    try {
        insert attendee;
        return [SELECT Id, Name, Email__c, Phone__c, Event__c 
                FROM Attendee__c WHERE Id = :attendee.Id LIMIT 1];

                System.debug(attendee);

    } catch (Exception e) {
        throw new AuraHandledException('Error adding attendee: ' + e.getMessage());
    }
}

@AuraEnabled
public static List<Attendee__c> getAttendeesByEvent(Id eventId) {
    if (eventId == null) {
        throw new AuraHandledException('Event ID is required.');
    }

    try {
        return [
            SELECT Id, Name, Email__c, Phone__c, Event__c
            FROM Attendee__c
            WHERE Event__c = :eventId
            ORDER BY CreatedDate DESC
        ];
    } catch (Exception e) {
        throw new AuraHandledException('Error fetching attendees: ' + e.getMessage());
    }
}

@AuraEnabled
public static void deleteAttendee(Id attendeeId) {
    if (attendeeId == null) {
        throw new AuraHandledException('Attendee ID is required for deletion.');
    }

    try {
        Attendee__c attendeeToDelete = [SELECT Id FROM Attendee__c WHERE Id = :attendeeId LIMIT 1];
        delete attendeeToDelete;
    } catch (QueryException qe) {
        throw new AuraHandledException('Attendee not found with provided ID.');
    } catch (DmlException e) {
        throw new AuraHandledException('Error deleting attendee: ' + e.getMessage());
    }
}

@AuraEnabled
public static Attendee__c updateAttendee(Attendee__c attendee) {
if (attendee == null || attendee.Id == null) {
    throw new AuraHandledException('Attendee ID is required for updating.');
}

if (String.isBlank(attendee.Name)) {
    throw new AuraHandledException('Attendee Name is required.');
}

try {
    update attendee;
    return [
        SELECT Id, Name, Email__c, Phone__c, Event__c 
        FROM Attendee__c 
        WHERE Id = :attendee.Id 
        LIMIT 1
        ];
    } catch (Exception e) {
        throw new AuraHandledException('Error updating attendee: ' + e.getMessage());
    }
}

}