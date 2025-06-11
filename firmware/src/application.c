#include <application.h>

#define BUZZER_GPIO TWR_GPIO_P17
#define BUTTON_GPIO TWR_GPIO_BUTTON

twr_button_t button;
uint64_t device_id;
char work_id[64] = "";
bool buzzer_is_buzzing = false;
int radio_listen_ms = 4000;
int radio_sleep_ms = 8000;
twr_radio_sub_t radio_subs[4];
twr_scheduler_task_id_t button_pressed_task_id;
bool button_pressed_ack_ack = false;
bool button_pressed_task_enabled = false;
int button_pressed_retries = 0;
int button_pressed_retry_ms = 500;
int button_pressed_max_retries = 5;
twr_scheduler_task_id_t buzzer_buzz_task_id;
bool buzzer_buzz_ack_ack = false;
bool buzzer_buzz_ack_task_enabled = false;
int buzzer_buzz_ack_retries = 0;
int buzzer_buzz_ack_retry_ms = 500;
int buzzer_buzz_ack_max_retries = 5;

void set_buzzer_is_buzzing(bool is_buzzing) {
    buzzer_is_buzzing = is_buzzing;
    twr_gpio_set_output(BUZZER_GPIO, !is_buzzing);
}

void button_pressed_task(void *param) {
    if (!button_pressed_task_enabled) {
        if (button_pressed_retries < button_pressed_max_retries) {
            twr_scheduler_plan_current_from_now(button_pressed_retry_ms);
            button_pressed_retries++;
        } else {
            button_pressed_retries = 0;
        }
        return;
    };
    if (button_pressed_ack_ack) {
        button_pressed_ack_ack = false;
        button_pressed_task_enabled = false;
        button_pressed_retries = 0;
        work_id[0] = '\0';
    } else if (button_pressed_retries < button_pressed_max_retries) {
        twr_radio_pub_string("button/pressed", work_id);
        twr_log_info("twr_radio_pub_string: button/pressed, payload: %s", work_id);
        twr_scheduler_plan_current_from_now(button_pressed_retry_ms);
        button_pressed_retries++;
    } else {
        button_pressed_retries = 0;
    }
}

void buzzer_buzz_task(void *param) {
    if (!buzzer_buzz_ack_task_enabled) {
        if (buzzer_buzz_ack_retries < buzzer_buzz_ack_max_retries) {
            twr_scheduler_plan_current_from_now(buzzer_buzz_ack_retry_ms);
            buzzer_buzz_ack_retries++;
        } else {
            buzzer_buzz_ack_retries = 0;
        }
        return;
    }
    if (buzzer_buzz_ack_ack) {
        buzzer_buzz_ack_ack = false;
        buzzer_buzz_ack_task_enabled = false;
        buzzer_buzz_ack_retries = 0;
        set_buzzer_is_buzzing(true);
    } else if (buzzer_buzz_ack_retries < buzzer_buzz_ack_max_retries) {
        twr_radio_pub_string("buzzer/buzz/ack", work_id);
        twr_log_info("twr_radio_pub_string: buzzer/buzz/ack, payload: %s", work_id);
        twr_scheduler_plan_current_from_now(buzzer_buzz_ack_retry_ms);
        buzzer_buzz_ack_retries++;
    } else {
        buzzer_buzz_ack_retries = 0;
    }
}

void button_event_handler(twr_button_t *self, twr_button_event_t event, void *event_param) {
    if (event == TWR_BUTTON_EVENT_CLICK) {
        if (strlen(work_id) > 0 && buzzer_is_buzzing) {
            button_pressed_task_enabled = true;        
        }
        set_buzzer_is_buzzing(false);
    }
}

void buzzer_buzz_remote_event_handler(uint64_t *id, const char *topic, void *value, void *param) {
    const char *payload = (const char *)value;
    twr_log_info("buzzer_buzz_remote_event, topic: %s payload: %s, sender_id: %llx", topic, payload, *id);
    if (payload != NULL && strlen(payload) > 0 && strlen(work_id) == 0) {
        strncpy(work_id, payload, sizeof(work_id) - 1);
        work_id[sizeof(work_id) - 1] = '\0';
        buzzer_buzz_ack_task_enabled = true;
        twr_log_info("buzzer_buzz_task_enabled: true");
    } else {
        twr_log_info("buzzer_buzz_task_enabled: failed to enable, work in-progress");
    }
}

void button_pressed_ack_remote_event_handler(uint64_t *id, const char *topic, void *value, void *param) {
    const char *payload = (const char *)value;
    twr_log_info("button_pressed_ack_remote_event_handler, topic: %s payload: %s, sender_id: %llx", topic, payload, *id);
    if (payload != NULL && strlen(payload) > 0 && strcmp(payload, work_id) == 0) {
        button_pressed_ack_ack  = true;
        twr_log_info("button_pressed_ack_ack: true");
    } else {
        twr_log_info("button_pressed_ack_ack: failed to enable, invalid payload");
    }
}

void buzzer_buzz_ack_ack_remote_event_handler(uint64_t *id, const char *topic, void *value, void *param) {
    const char *payload = (const char *)value;
    twr_log_info("buzzer_buzz_ack_ack_remote_event_handler, topic: %s payload: %s, sender_id: %llx", topic, payload, *id);
    if (payload != NULL && strlen(payload) > 0 && strcmp(payload, work_id) == 0) {
        buzzer_buzz_ack_ack = true;
        twr_log_info("buzzer_buzz_ack_ack: true");
    } else {
        twr_log_info("buzzer_buzz_ack_ack: failed to enable, invalid payload");
    }
}

void get_work_id_remote_event_handler(uint64_t *id, const char *topic, void *value, void *param) {
    twr_log_info("get_work_id_remote_event_handler, topic: %s, sender_id: %llx", topic, *id);
    twr_radio_pub_string("work_id", work_id);
    twr_log_info("twr_radio_pub_string: work_id, payload: %s", work_id);
}

void radio_event_handler(twr_radio_event_t event, void *event_param) {
    if (event == TWR_RADIO_EVENT_INIT_DONE) {
        device_id = twr_radio_get_my_id();
        twr_log_info("device id: %llx", device_id);
    }
}

void radio_task(void *param) {
    twr_log_info("scheduler");
    twr_radio_listen(radio_listen_ms);
    twr_radio_pub_int("radio/listening", &radio_listen_ms);
    twr_scheduler_plan_from_now(buzzer_buzz_task_id, 1000);
    twr_scheduler_plan_from_now(button_pressed_task_id, 1000);
    twr_scheduler_plan_current_from_now(radio_listen_ms + radio_sleep_ms);
}

void application_init(void) {
    // log
    twr_log_init(TWR_LOG_LEVEL_DEBUG, TWR_LOG_TIMESTAMP_ABS);
    twr_log_info("init");

    // radio
    twr_radio_init(TWR_RADIO_MODE_NODE_SLEEPING);
    twr_radio_listen(radio_listen_ms);
    twr_radio_set_event_handler(radio_event_handler, NULL);
    twr_radio_pairing_request("pet feeder", FW_VERSION);

    // buzzer
    twr_gpio_init(BUZZER_GPIO);
    twr_gpio_set_mode(BUZZER_GPIO, TWR_GPIO_MODE_OUTPUT);
    set_buzzer_is_buzzing(false);

    // radio subscriptions
    radio_subs[0].topic = "1/buzzer/buzz";
    radio_subs[0].type = TWR_RADIO_SUB_PT_STRING;
    radio_subs[0].callback = buzzer_buzz_remote_event_handler;

    radio_subs[1].topic = "2/buzzer/buzz/ack/ack";
    radio_subs[1].type = TWR_RADIO_SUB_PT_STRING;
    radio_subs[1].callback = buzzer_buzz_ack_ack_remote_event_handler;

    radio_subs[2].topic = "3/button/pressed/ack";
    radio_subs[2].type = TWR_RADIO_SUB_PT_STRING;
    radio_subs[2].callback = button_pressed_ack_remote_event_handler;

    radio_subs[3].topic = "4/work_id/get";
    radio_subs[3].callback = get_work_id_remote_event_handler;

    // radio subscriptions
    int radio_subs_len = sizeof(radio_subs) / sizeof(twr_radio_sub_t);
    twr_radio_set_subs((twr_radio_sub_t *)radio_subs, radio_subs_len);
    twr_log_info("radio_subs_len: %d", radio_subs_len);

    // button
    twr_button_init(&button, BUTTON_GPIO, TWR_GPIO_PULL_DOWN, false);
    twr_button_set_event_handler(&button, button_event_handler, NULL);

    // scheduler
    button_pressed_task_id = twr_scheduler_register(button_pressed_task, NULL, TWR_TICK_INFINITY);
    buzzer_buzz_task_id = twr_scheduler_register(buzzer_buzz_task, NULL, TWR_TICK_INFINITY);
    twr_scheduler_register(radio_task, NULL, 3000);
}