"# project-super-awesome-team-1" 

openai / swagger

1. Scalability not required, ws and mqtt lib are fine, aws services not required neither redis + multithreading + load balancing.
2. Postman api client has mqtt support, insomnia does not.

Next Class:
1. Backend Mqtt Broker (2 gateways)
2. IoT Gateway

Mqtt Data Replication
1. Display "Device is out of sync" if devices is offline while user makes changes to schedule.
2. Once device is online, if device has logs that are no longer valid, then those logs will be ignored.
3. Reminders will still execute and log even if device is out of sync.