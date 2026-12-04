Open the extracted Kafka folder—the one containing bin and config—in PowerShell. In File Explorer, you can open that folder, click the address bar, type powershell, and press Enter.

Kafka's Windows batch launcher builds a classpath from its JARs and does not handle spaces in the installation path reliably. If you see `The input line is too long` or Java reports it cannot find a class named `Jain\kafka\libs\...`, move or copy the Kafka distribution folder itself (the folder containing `bin`, `config`, and `libs`) to a short path with no spaces, such as `C:\kafka`. If you cannot create that folder, try `C:\Users\Public\kafka`. Open PowerShell in the new folder and run the commands there.

Run these commands once to initialize KRaft storage and start Kafka:

$clusterId = & .\bin\windows\kafka-storage.bat random-uuid
.\bin\windows\kafka-storage.bat format --standalone -t $clusterId -c .\config\server.properties
.\bin\windows\kafka-server-start.bat .\config\server.properties

Keep that window open; it’s the running broker. Don’t format the storage again after this initial setup.

If `kafka-server-start.bat` says `wmic` is not recognized, first check whether broker logs continue and the terminal stays busy; the batch script may still continue with its 64-bit heap fallback. If it exits back to the PowerShell prompt, set the heap size explicitly before retrying; this skips Kafka's optional Windows architecture check:

$env:KAFKA_HEAP_OPTS = "-Xmx1G -Xms1G"
.\bin\windows\kafka-server-start.bat .\config\server.properties

Once it starts, open a second PowerShell window in the same Kafka folder and create Life OS’s topic:

.\bin\windows\kafka-topics.bat --create --topic lifeos.revisit-events.v1 --bootstrap-server localhost:9092 --partitions 1 --replication-factor 1

Then let me know whether the broker started or share any error output.