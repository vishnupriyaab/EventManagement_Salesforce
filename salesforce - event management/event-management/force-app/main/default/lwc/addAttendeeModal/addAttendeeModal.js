import { LightningElement, api } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import addAttendee from '@salesforce/apex/AttendeeController.addAttendee';
import updateAttendee from '@salesforce/apex/AttendeeController.updateAttendee';

export default class AddAttendeeModal extends LightningElement {
    @api isOpen = false;
    @api eventId;
    @api isEdit = false;
    _attendee = null;

    name = '';
    email = '';
    phone = '';
    isLoading = false;

    @api
    set attendee(value) {
        this._attendee = value;
        if (this.isEdit && value) {
            this.name = value.Name;
            this.email = value.Email__c;
            this.phone = value.Phone__c;
        }
    }

    get attendee() {
        return this._attendee;
    }

    connectedCallback() {
        if (this.isEdit && this.attendee) {
            this.name = this.attendee.Name;
            this.email = this.attendee.Email__c;
            this.phone = this.attendee.Phone__c;
        }
    }

    get submitButtonLabel() {
        return this.isEdit ? 'Update' : 'Add';
    }

    get modalHeading() {
        return this.isEdit ? 'Edit Attendee' : 'Add Attendee';
    }

    handleNameChange(e) {
        this.name = e.detail.value;
    }

    handleEmailChange(e) {
        this.email = e.detail.value;
    }

    handlePhoneChange(e) {
        this.phone = e.detail.value;
    }

    handleClose() {
        console.log("12345678909876543")
        this.dispatchEvent(new CustomEvent('close'));
        setTimeout(() => {
            this.resetForm();
        }, 0);
    }

    handleSave() {
        if (!this.name.trim()) {
            this.showToast('Error', 'Attendee name is required.', 'error');
            return;
        }

        this.isLoading = true;

        const attendee = {
            Name: this.name,
            Email__c: this.email,
            Phone__c: this.phone,
            Event__c: this.eventId
        };

        if (this.isEdit && this.attendee?.Id) {
            attendee.Id = this.attendee.Id;
        }

        console.log(this.isEdit ? 'Updating attendee...' : 'Creating attendee...');
        console.log('Attendee object:', JSON.stringify(attendee));

        const action = this.isEdit ? updateAttendee : addAttendee;
        console.log(action, "actionnnnnnn")

        action({ attendee })
            .then((result) => {
                console.log("qwertyuiop", JSON.stringify(result));
                this.showToast('Success', this.isEdit ? 'Attendee updated successfully!' : 'Attendee added successfully!', 'success');
                if (this.isEdit) {
                    this.dispatchEvent(new CustomEvent('updated'));
                    console.log("!!!!!!!!!!!!!")
                } else {
                    this.dispatchEvent(new CustomEvent('added'));
                    console.log("**********")
                }
                console.log("11111")
                this.handleClose();
                console.log("2222")
            })
            .catch(err => {
                console.error('Error saving attendee:', err);
                let message = 'Unexpected error occurred.';

                if (err && err.body) {
                    message = err.body.message || err.body.exceptionType || message;
                } else if (err && err.message) {
                    message = err.message;
                }

                this.showToast('Error', message, 'error');
            })
            .finally(() => {
                this.isLoading = false;
            });
    }

    resetForm() {
        this.name = '';
        this.email = '';
        this.phone = '';
        this._attendee = null;
        this.isLoading = false;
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
}