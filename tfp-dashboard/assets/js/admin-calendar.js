/* TFP Admin Dashboard — Calendar interactions (day details, modals, AJAX). */
document.addEventListener('DOMContentLoaded', function () {
    var settings = window.tfpAdminCalendar || {};
    if (!settings.ajaxUrl || !settings.nonce) return;

    /* ---------------------------------------------------------------------
     * Helpers
     * ------------------------------------------------------------------- */

    function post(action, data) {
        var body = new URLSearchParams();
        body.append('action', action);
        body.append('nonce', settings.nonce);
        Object.keys(data || {}).forEach(function (key) {
            body.append(key, data[key]);
        });
        return fetch(settings.ajaxUrl, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
            body: body.toString()
        }).then(function (response) {
            return response.json();
        });
    }

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = text;
        return node;
    }

    /* ---------------------------------------------------------------------
     * Day detail panel (Select a day)
     * ------------------------------------------------------------------- */

    var dayPanel = document.querySelector('[data-caladmin-day-panel]');

    function renderEmptyPanel() {
        if (!dayPanel) return;
        dayPanel.innerHTML = '';
        var box = el('div', 'tfp-caladmin-day-empty');
        var icon = el('div', 'tfp-caladmin-day-empty__icon');
        icon.innerHTML = '<svg width="34" height="34" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="15" height="14" rx="2"/><path d="M6 2v4"/><path d="M14 2v4"/><path d="M2.5 8.5h15"/><circle cx="7" cy="12" r=".7"/><circle cx="10" cy="12" r=".7"/><circle cx="13" cy="12" r=".7"/><circle cx="7" cy="15" r=".7"/><circle cx="10" cy="15" r=".7"/></svg>';
        box.appendChild(icon);
        box.appendChild(el('p', '', 'Click a date on the calendar to see meetings and details.'));
        dayPanel.appendChild(box);
    }

    function renderDayPanel(payload) {
        if (!dayPanel) return;
        dayPanel.innerHTML = '';

        var card = el('div', 'tfp-caladmin-day-card');
        card.appendChild(el('div', 'tfp-caladmin-day-card__date', payload.date_label || payload.date));

        if (payload.off_day) {
            var offWrap = el('div', 'tfp-caladmin-day-card__offday');
            offWrap.appendChild(el('span', 'tfp-caladmin-pill tfp-caladmin-pill--off', payload.off_day.name || 'Off day'));
            offWrap.appendChild(el('small', '', 'Global off day'));
            card.appendChild(offWrap);
        }

        var meetings = payload.meetings || [];
        if (meetings.length) {
            var list = el('ul', 'tfp-caladmin-day-meetings');
            meetings.forEach(function (meeting) {
                var li = el('li');

                var row = el('div', 'tfp-caladmin-day-meetings__row');
                row.appendChild(el('strong', '', meeting.title || meeting.cohort || 'Meeting'));
                row.appendChild(el('span', '', meeting.start_label || meeting.time || ''));
                li.appendChild(row);

                if (meeting.facilitator) {
                    li.appendChild(el('small', '', meeting.facilitator));
                }

                var meta = el('div', 'tfp-caladmin-day-meetings__meta');
                if (meeting.meeting_url) {
                    var link = el('a', '', 'Join meeting');
                    link.href = meeting.meeting_url;
                    link.target = '_blank';
                    link.rel = 'noopener';
                    meta.appendChild(link);
                }
                if (meeting.type === 'one_off') {
                    var del = el('button', 'tfp-caladmin-link-btn is-danger', 'Delete');
                    del.type = 'button';
                    del.setAttribute('data-delete-meeting', String(meeting.id || '').replace(/^m-/, ''));
                    meta.appendChild(del);
                } else {
                    meta.appendChild(el('em', '', 'Recurring weekly'));
                }
                li.appendChild(meta);

                list.appendChild(li);
            });
            card.appendChild(list);
        } else {
            card.appendChild(el('p', 'tfp-caladmin-day-card__empty', 'No meetings scheduled for this day.'));
        }

        dayPanel.appendChild(card);
    }

    function selectDate(date) {
        document.querySelectorAll('.tfp-caladmin-day.is-selected').forEach(function (node) {
            node.classList.remove('is-selected');
        });
        document.querySelectorAll('[data-caladmin-date="' + date + '"].tfp-caladmin-day').forEach(function (node) {
            node.classList.add('is-selected');
        });
        if (!dayPanel) return;
        dayPanel.innerHTML = '';
        var loading = el('div', 'tfp-caladmin-day-card');
        loading.appendChild(el('div', 'tfp-caladmin-day-card__empty', 'Loading…'));
        dayPanel.appendChild(loading);
        post('tfp_admin_calendar_day', { date: date })
            .then(function (json) {
                if (json && json.success && json.data) {
                    renderDayPanel(json.data);
                } else {
                    renderEmptyPanel();
                }
            })
            .catch(function () {
                renderEmptyPanel();
            });
    }

    document.addEventListener('click', function (event) {
        var trigger = event.target.closest('[data-caladmin-date]');
        if (trigger && !trigger.classList.contains('is-inactive')) {
            selectDate(trigger.getAttribute('data-caladmin-date'));
        }
    });

    /* ---------------------------------------------------------------------
     * Modals
     * ------------------------------------------------------------------- */

    function openModal(modal) {
        if (!modal) return;
        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        var firstField = modal.querySelector('input, select');
        if (firstField) firstField.focus();
    }

    function closeModal(modal) {
        if (!modal) return;
        modal.hidden = true;
        document.body.style.overflow = '';
        var status = modal.querySelector('[data-form-status]');
        if (status) {
            status.textContent = '';
            status.classList.remove('is-success');
        }
    }

    var offDayModal = document.querySelector('[data-offday-modal]');
    var meetingModal = document.querySelector('[data-meeting-modal]');

    document.querySelectorAll('[data-open-offday-modal]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            openModal(offDayModal);
        });
    });

    document.querySelectorAll('[data-open-meeting-modal]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            openModal(meetingModal);
        });
    });

    document.addEventListener('click', function (event) {
        if (event.target.closest('[data-close-modal]')) {
            closeModal(event.target.closest('.tfp-caladmin-modal'));
        }
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
            document.querySelectorAll('.tfp-caladmin-modal:not([hidden])').forEach(closeModal);
        }
    });

    /* ---------------------------------------------------------------------
     * Forms
     * ------------------------------------------------------------------- */

    function handleForm(form, action, buildPayload) {
        if (!form) return;
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            var status = form.querySelector('[data-form-status]');
            var submitBtn = form.querySelector('button[type="submit"]');
            if (status) {
                status.textContent = '';
                status.classList.remove('is-success');
            }
            if (submitBtn) submitBtn.disabled = true;

            var payload = buildPayload(new FormData(form));
            post(action, payload)
                .then(function (json) {
                    if (submitBtn) submitBtn.disabled = false;
                    if (json && json.success) {
                        if (status) {
                            status.textContent = 'Saved. Refreshing…';
                            status.classList.add('is-success');
                        }
                        window.location.reload();
                    } else if (status) {
                        status.textContent = (json && json.data && json.data.message) || 'Something went wrong. Please try again.';
                    }
                })
                .catch(function () {
                    if (submitBtn) submitBtn.disabled = false;
                    if (status) status.textContent = 'Something went wrong. Please try again.';
                });
        });
    }

    handleForm(document.querySelector('[data-offday-form]'), 'tfp_admin_calendar_add_off_day', function (fd) {
        return {
            name: (fd.get('name') || '').toString().trim(),
            date: (fd.get('date') || '').toString().trim()
        };
    });

    handleForm(document.querySelector('[data-meeting-form]'), 'tfp_admin_calendar_add_meeting', function (fd) {
        return {
            cohort_id: (fd.get('cohort_id') || '').toString().trim(),
            title: (fd.get('title') || '').toString().trim(),
            date: (fd.get('date') || '').toString().trim(),
            time: (fd.get('time') || '18:00').toString().trim(),
            meeting_url: (fd.get('meeting_url') || '').toString().trim()
        };
    });

    /* ---------------------------------------------------------------------
     * Delete actions (off days / one-off meetings)
     * ------------------------------------------------------------------- */

    document.addEventListener('click', function (event) {
        var offBtn = event.target.closest('[data-delete-offday]');
        var meetingBtn = event.target.closest('[data-delete-meeting]');

        if (offBtn) {
            if (!window.confirm('Delete this off day?')) return;
            offBtn.disabled = true;
            post('tfp_admin_calendar_delete_off_day', { off_day_id: offBtn.getAttribute('data-delete-offday') })
                .then(function (json) {
                    if (json && json.success) {
                        window.location.reload();
                    } else {
                        offBtn.disabled = false;
                        window.alert((json && json.data && json.data.message) || 'Could not delete the off day.');
                    }
                })
                .catch(function () {
                    offBtn.disabled = false;
                    window.alert('Could not delete the off day.');
                });
        }

        if (meetingBtn) {
            if (!window.confirm('Delete this meeting?')) return;
            meetingBtn.disabled = true;
            post('tfp_admin_calendar_delete_meeting', { meeting_id: meetingBtn.getAttribute('data-delete-meeting') })
                .then(function (json) {
                    if (json && json.success) {
                        window.location.reload();
                    } else {
                        meetingBtn.disabled = false;
                        window.alert((json && json.data && json.data.message) || 'Could not delete the meeting.');
                    }
                })
                .catch(function () {
                    meetingBtn.disabled = false;
                    window.alert('Could not delete the meeting.');
                });
        }
    });
});
