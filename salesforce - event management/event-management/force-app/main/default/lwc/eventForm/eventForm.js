import { LightningElement, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';
import getEventsWithAttendees from '@salesforce/apex/EventController.getEventsWithAttendees';
import createEvent from '@salesforce/apex/EventController.createEvent';
import updateEvent from '@salesforce/apex/EventController.updateEvent';
import deleteEvent from '@salesforce/apex/EventController.deleteEvent';

export default class EventManager extends LightningElement {
    events = [];
    eventName = '';
    eventDate = '';
    eventDesc = '';
    editingId = null;
    isLoading = false;
    wiredEventsResult;


    @wire(getEventsWithAttendees)
    wiredEvents(result) {
        this.wiredEventsResult = result;
        if (result.data) {
            this.events = result.data.map(evt => ({
                ...evt,
                formattedDate__c: this.formatDateForInput(evt.Date__c)
            }));
        } else if (result.error) {
            console.error(result.error);
            this.showToast('Error', 'Failed to load events.', 'error');
            this.events = [];
        }
    }

    get buttonLabel() {
        return this.editingId ? 'Update Event' : 'Create Event';
    }

    handleNameChange(event) {
        this.eventName = event.detail.value;
    }

    handleDateChange(event) {
        this.eventDate = event.detail.value;
    }

    handleDescChange(event) {
        this.eventDesc = event.detail.value;
    }

    handleSave() {
        if (!this.eventName || !this.eventDate) {
            this.showToast('Error', 'Event Name and Date are required.', 'error');
            return;
        }
        const selectedDate = new Date(this.eventDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (selectedDate < today) {
            this.showToast('Error', 'Event date is in the past so cannot be added.', 'error');
        } else {
            this.isLoading = true;

            const evt = {
                Name: this.eventName,
                Date__c: this.eventDate,
                Description__c: this.eventDesc,
                Id: this.editingId
            };

            const action = this.editingId ? updateEvent({ evt }) : createEvent({ evt });

            action.then(() => {
                this.showToast('Success', this.editingId ? 'Event updated successfully!' : 'Event created successfully!', 'success');
                this.resetForm();

                return refreshApex(this.wiredEventsResult);
            }).catch(err => {
                console.log(err);
                this.showToast('Error', 'An error occurred while saving the event.', 'error');
            }).finally(() => {
                this.isLoading = false;
            });
        }
    }

    handleEdit(event) {
        const id = event.detail.id;
        const selectedEvent = this.events.find(e => e.Id === id);
        if (selectedEvent) {
            this.eventName = selectedEvent.Name;
            this.eventDate = this.formatDateForInput(selectedEvent.Date__c);
            this.eventDesc = selectedEvent.Description__c || '';
            this.editingId = selectedEvent.Id;

            this.scrollToForm();
            this.showToast('Info', 'Event loaded for editing.', 'info');
        }
    }

    handleDelete(event) {
        const id = event.detail.id;
        const eventToDelete = this.events.find(e => e.Id === id);

        if (!eventToDelete) return;

        if (!confirm(`Are you sure you want to delete "${eventToDelete.Name}"?`)) {
            return;
        }

        this.isLoading = true;

        deleteEvent({ eventId: id })
            .then(() => {
                this.showToast('Success', 'Event deleted successfully!', 'success');
                return refreshApex(this.wiredEventsResult);
            })
            .catch(err => {
                console.error(err);
                this.showToast('Error', 'An error occurred while deleting the event.', 'error');
            })
            .finally(() => {
                this.isLoading = false;
                if (this.editingId === id) {
                    this.resetForm();
                }
            });
    }

    handleAttendeeAdded() {
        refreshApex(this.wiredEventsResult);
    }

    resetForm() {
        this.eventName = '';
        this.eventDate = '';
        this.eventDesc = '';
        this.editingId = null;
    }

    scrollToForm() {
        const formElement = this.template.querySelector('.form-container');
        if (formElement) {
            formElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    showToast(title, message, variant) {
        const event = new ShowToastEvent({
            title: title,
            message: message,
            variant: variant,
            mode: 'dismissable'
        });
        this.dispatchEvent(event);
    }

    formatDateForInput(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
}