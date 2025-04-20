"# project-super-awesome-team-1" 

# Scalability - NOT REQUIRED
* Use MQTT NODEJS Library
* Use WS NODEJS Library
* Scalability: Redis + Multithreading + Load Balancing Vs. Scalability Service

# Data Replication - MQTT
* Device out of Sync, when device is not synced with backend reminders.
* If IoT Gateway sends logs for invalid reminders, they are ignored.
* IoT Gateway will execute all local reminders regardless if out sync.

# TODO
1. Backend MQTT Broker
2. IoT Gateway

# Developer Notes
1. Mqtt clientId usage:
    - AWS IoT Core, must match a registered thing name (device ID)
2. Mqtt Security
    Implemented:
        1. clientId/deviceId lookup
    TODO:
        1. Username/Password Vs. JWT Token
3. Adding reminders/sync-status topic to MQTT Broker
4. Add event for NotificationService that user is on website connected WS.