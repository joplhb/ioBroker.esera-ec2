# ioBroker.esera-ec2 0.3.1

Development adapter for ESERA EC2, MSP100/200/202/203 and the EC2 system I/O.


## 0.3.1
- Removed the free command templates.
- Added fixed ESERA ASCII commands for EC2 system outputs: `set,sys,out,<channel>,<0|1>`.
- Added fixed analog command: `set,sys,ana,<0..1000>`.
- Added a serialized command queue.
- Commands wait until the controller reports `READY`.
- A command is acknowledged in ioBroker only after matching `SYS2` or `SYS3` feedback.
- Added command timeout and diagnostics.

## Feedback formats
- `SYS1_1`: four digital inputs, bit image 0..15.
- `SYS2_1`: five relay outputs, bit image 0..31.
- `SYS3`: analog output 0..1000, corresponding to 0..10.00 V.

Test output switching without a connected load first. This adapter does not replace electrical safety measures.

## Acknowledgements
 
This project was developed with assistance from Microsoft Copilot.
It is an independent open-source project and is not affiliated with, endorsed by, or sponsored by Microsoft.
