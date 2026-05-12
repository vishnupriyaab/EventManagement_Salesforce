import deleteAttendee from '@salesforce/apex/AttendeeController.deleteAttendee';
import { api, LightningElement } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class EventList extends LightningElement {
    @api events = [];

    isAttendeeModalOpen = false;
    selectedEventId = null;
    editAttendeeData = null;

    get isEditingAttendee() {
        return this.editAttendeeData !== null;
    }

    handleEdit(event) {
        const id = event.target.dataset.id;
        this.dispatchEvent(new CustomEvent('edit', {
            detail: { id }
        }));
    }

    handleDelete(event) {
        const id = event.target.dataset.id;
        this.dispatchEvent(new CustomEvent('delete', {
            detail: { id }
        }))
    }

    handleAddAttendee(event) {
        this.selectedEventId = event.target.dataset.id;
        this.editAttendeeData = null;
        this.isAttendeeModalOpen = true;
    }

    handleEditAttendee(event) {
        const attendeeId = event.target.dataset.attendeeId;
        const eventId = event.target.dataset.eventId;

        const selectedEvent = this.events.find(evt => evt.Id === eventId);
        const attendee = selectedEvent?.Attendee__r?.find(att => att.Id === attendeeId);

        if (attendee) {
            this.editAttendeeData = attendee;
            this.selectedEventId = eventId;
            this.isAttendeeModalOpen = true;
        }
    }

    handleDeleteAttendee(event) {
        const attendeeId = event.target.dataset.attendeeId;

        if (confirm('Are you sure you want to delete this attendee?')) {
            deleteAttendee({ attendeeId }).then(() => {
                this.dispatchEvent(new ShowToastEvent({
                    title: 'Success',
                    message: 'Attendee deleted successfully.',
                    variant: 'success'
                }));

                this.dispatchEvent(new CustomEvent('attendeeadded'));
            }).catch(error => {
                this.dispatchEvent(new ShowToastEvent({
                    title: 'Error deleting attendee',
                    message: error.body?.message || error.message,
                    variant: 'error'
                }));
            })
        }
    }

    handleModalClose() {
        this.isAttendeeModalOpen = false;
        this.selectedEventId = null;
        this.editAttendeeData = null;
    }

    handleAttendeeAdded() {
        this.handleModalClose();
        this.dispatchEvent(new CustomEvent('attendeeadded'));
    }

    handleAttendeeUpdated() {
        this.dispatchEvent(new CustomEvent('attendeeadded'));
        this.handleModalClose();
    }
} 
