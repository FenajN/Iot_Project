"# project-super-awesome-team-1" 

# Scalability - NOT REQUIRED
* MQTT -- Use mqtt-packet lib
* WS -- Use ws lib
* Scalability -- (Redis + Multithreading + Load Balancing) vs. Scalability Service (AWS IoT Core)

# Data Replication - MQTT and HTTP
* Sync -- Device that is not synced with backend reminders will be detected as out of sync.
    * Device will execute replicated reminders, regardless if out of sync.
    * Reminder logs sent by the gateway client that are no longer valid will be ignored.
* HTTP -- downloading reminders and posting reminder logs
* MQTT -- sync calls: reminder/created, reminder/updated