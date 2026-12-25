window.WORDS_DATA = {
  "meta": {
    "version": "2.0.0",
    "title": "芯片手册与嵌软英语实战词库",
    "updatedAt": "2026-12-25",
    "groups": [
      "熟词僻义",
      "电气与热参数",
      "外设与时序",
      "手册句式与驱动",
      "缩写与符号"
    ]
  },
  "groups": [
    "熟词僻义",
    "电气与热参数",
    "外设与时序",
    "手册句式与驱动",
    "缩写与符号"
  ],
  "words": [
    {
      "word": "assert / de-assert",
      "pos": "v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "拉有效 / 撤销有效（置有效电平）",
      "enEx": "NRST must be asserted low externally during POR until VDD reaches the minimum operating voltage.",
      "zhEx": "上电复位期间须从外部将 NRST 拉低有效，直到 VDD 达到最低工作电压。",
      "note": "日常义为“断言/声称”；芯片手册中指将控制信号置为有效电平（低有效即拉低，高有效即拉高），de-assert 表示撤销有效。"
    },
    {
      "word": "sink (current)",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "灌电流（吸收电流流入引脚）",
      "enEx": "Each STM32F407 I/O pin can sink up to 25 mA, while total current sunk by all I/Os must not exceed 120 mA.",
      "zhEx": "每个 STM32F407 I/O 引脚最大可吸收 25 mA 灌电流，所有 I/O 总灌电流不得超过 120 mA。",
      "note": "日常义为“下沉/水槽”；电路手册中指电流从外部负载流入芯片引脚再入地，常见于开漏输出或低电平点亮 LED 场景。"
    },
    {
      "word": "source (current)",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "拉电流（向外部输出电流）",
      "enEx": "The GPIO push-pull stage sources current to the load when the output data register bit is set to 1.",
      "zhEx": "当输出数据寄存器位置 1 时，GPIO 推挽输出级向负载提供拉电流。",
      "note": "日常义为“来源/源头”；手册中作动词指引脚主动向外输出电流（与 sink 相对），同时在 MOSFET 里名词指“源极”。"
    },
    {
      "word": "tolerant",
      "pos": "adj.",
      "group": "熟词僻义",
      "full": "",
      "zh": "耐压的 / 兼容高电平的",
      "enEx": "Most STM32F407 GPIOs are 5 V-tolerant (FT) when configured in input floating or open-drain mode.",
      "zhEx": "STM32F407 的大多数 GPIO 在配置为浮空输入或开漏模式时均支持 5 V 耐压（FT）。",
      "note": "日常义为“宽容的”；手册里常以 5V-tolerant 或 fault-tolerant 出现，指 3.3 V 芯片引脚可直接承受 5 V 信号而不烧毁。"
    },
    {
      "word": "floating",
      "pos": "adj.",
      "group": "熟词僻义",
      "full": "",
      "zh": "浮空的 / 悬空的（无确定电平）",
      "enEx": "Never leave unused CMOS input pins floating, as indeterminate voltage levels increase leakage current.",
      "zhEx": "切勿将未使用的 CMOS 输入引脚悬空，不确定的电平会导致漏电流显著增大。",
      "note": "日常义为“漂浮的”；硬件手册中指引脚既未接电源/地也未接上下拉，电平易受干扰乱跳，应配置模拟模式或上下拉。"
    },
    {
      "word": "trim / trimmed",
      "pos": "v./adj.",
      "group": "熟词僻义",
      "full": "",
      "zh": "微调 / 出厂校准",
      "enEx": "The internal 16 MHz HSI RC oscillator is factory-trimmed to 1% accuracy at 25 °C and can be further trimmed via HSITRIM.",
      "zhEx": "内部 16 MHz HSI RC 振荡器在 25 °C 下出厂校准精度为 1%，并可通过 HSITRIM 位进一步微调。",
      "note": "日常义为“修剪”；芯片手册中指通过熔丝或校准寄存器微调内部时钟、基准电压或偏置电阻以消除工艺离散性。"
    },
    {
      "word": "retain / retention",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "保持（数据/状态）/ 数据保持力",
      "enEx": "In Stop mode, all SRAM and register contents are retained while the high-speed oscillators are powered down.",
      "zhEx": "在停止模式下，高速振荡器关闭，但所有 SRAM 和寄存器内容均得以保持。",
      "note": "日常义为“保留/挽留”；嵌入式低功耗与 Flash 手册中指休眠期间维持 RAM 内容，或掉电后 Flash 保持数据的年限（Data retention）。"
    },
    {
      "word": "tie (tied to)",
      "pos": "v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "短接至 / 固定接到（某电平）",
      "enEx": "If the external crystal is not used, OSC_IN should be tied directly to GND and OSC_OUT left unconnected.",
      "zhEx": "若不使用外部晶振，OSC_IN 应直接短接到 GND，OSC_OUT 保持悬空。",
      "note": "日常义为“系/打结”；原理图与手册中 tied high / tied to GND 表示把引脚直接或经电阻固定接到高电平或地。"
    },
    {
      "word": "toggle",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "翻转（电平 0/1 切换）",
      "enEx": "Configure the timer channel in Output Compare Toggle mode to flip the OC1 pin on every counter match.",
      "zhEx": "将定时器通道配置为输出比较翻转模式，以便在每次计数器匹配时翻转 OC1 引脚电平。",
      "note": "日常义为“切换开关”；嵌入式里专指把逻辑电平或寄存器位在 0 和 1 之间取反切换，如定时器翻转输出与看门狗喂狗脉冲。"
    },
    {
      "word": "latch / latch-up",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "锁存 / 闩锁效应",
      "enEx": "Exceeding the maximum injection current on an I/O pin may trigger CMOS latch-up and cause permanent damage.",
      "zhEx": "超过 I/O 引脚最大注入电流可能触发 CMOS 闩锁效应，导致芯片永久损坏。",
      "note": "日常义为“门闩/锁扣”；数字电路中 latch 指电平触发的锁存器，而 latch-up 是寄生晶闸管导通引发电源对地短路烧芯片的故障。"
    },
    {
      "word": "quiescent",
      "pos": "adj.",
      "group": "熟词僻义",
      "full": "",
      "zh": "静态的（空载/待机时的）",
      "enEx": "This ultra-low-power LDO features a typical quiescent current (IQ) of 1.2 µA with no external load.",
      "zhEx": "这款超低功耗 LDO 在无外部负载时的典型静态电流（IQ）仅为 1.2 µA。",
      "note": "日常义为“寂静的/休眠的”；电源芯片与运放手册中特指无负载或无输入信号时芯片自身消耗的静态电流，决定电池续航。"
    },
    {
      "word": "spurious",
      "pos": "adj.",
      "group": "熟词僻义",
      "full": "",
      "zh": "伪的 / 虚假触发的 / 杂散的",
      "enEx": "Clearing the peripheral interrupt flag too late before exiting the ISR can result in a spurious interrupt.",
      "zhEx": "在退出中断服务程序前过晚清除外设中断标志，可能会引发一次虚假中断。",
      "note": "日常义为“伪造的/假的”；嵌入式里常指无真实事件却误触发的伪中断（spurious IRQ）或射频频谱里的杂散发射。"
    },
    {
      "word": "burst",
      "pos": "n./adj.",
      "group": "熟词僻义",
      "full": "",
      "zh": "突发传输（连续多拍读写）",
      "enEx": "The DMA controller supports 4-, 8-, and 16-beat incremental burst transfers across the AHB bus.",
      "zhEx": "DMA 控制器支持在 AHB 总线上进行 4 拍、8 拍和 16 拍增量突发传输。",
      "note": "日常义为“爆发/炸裂”；总线与存储器手册中指只需发一次首地址即可连续传输多个数据单元的高效模式，如 DMA/SPI/SDRAM burst。"
    },
    {
      "word": "bypass",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "旁路 / 退耦（绕过某级电路）",
      "enEx": "Place a 100 nF ceramic bypass capacitor as close as possible to each VDD/VSS power pin pair.",
      "zhEx": "应在每对 VDD/VSS 电源引脚尽可能近的位置放置一颗 100 nF 陶瓷旁路电容。",
      "note": "日常义为“绕道/旁道”；硬件里既指滤除高频噪声的旁路电容，也指时钟/稳压器旁路模式（如 HSE Bypass 直接输入外部时钟）。"
    },
    {
      "word": "alias / aliased",
      "pos": "n./adj.",
      "group": "熟词僻义",
      "full": "",
      "zh": "地址别名（映射）/ 频率混叠",
      "enEx": "Bit-band alias regions map each bit in SRAM or peripheral memory to a dedicated 32-bit word address.",
      "zhEx": "位带别名区将 SRAM 或外设内存中的每一个比特映射到一个独立的 32 位字地址。",
      "note": "日常义为“化名/别名”；Cortex-M 中指同一物理地址的多重映射（如 Boot/位带别名），ADC 采样中则指采样率不足引发的信号混叠。"
    },
    {
      "word": "mask / maskable",
      "pos": "v./adj.",
      "group": "熟词僻义",
      "full": "",
      "zh": "屏蔽 / 位掩码 / 可屏蔽的",
      "enEx": "Setting PRIMASK to 1 masks all exceptions with configurable priority, leaving only NMI and HardFault active.",
      "zhEx": "将 PRIMASK 置 1 会屏蔽所有可配置优先级异常，仅保留 NMI 和 HardFault 生效。",
      "note": "日常义为“面具/口罩”；嵌入式里作动词指禁用中断或事件触发，作名词指按位与/或操作提取寄存器位段的 bitmask。"
    },
    {
      "word": "stretch",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "时钟延展（拉长低电平等待）",
      "enEx": "An I2C slave may hold SCL low to stretch the clock until its receive buffer is ready for the next byte.",
      "zhEx": "I2C 从机可通过拉低 SCL 进行时钟延展，直到其接收缓冲区准备好接收下一字节。",
      "note": "日常义为“拉伸/伸展”；I2C 协议中 Clock Stretching 指从机处理不过来时主动拉住 SCL 低电平暂停通信，主机必须支持检测。"
    },
    {
      "word": "excursion",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "偏移 / 越限波动（电压或温度）",
      "enEx": "Transient voltage excursions beyond the absolute maximum ratings may degrade long-term device reliability.",
      "zhEx": "超出绝对最大额定值的瞬态电压偏移可能会降低器件的长期可靠性。",
      "note": "日常义为“短途旅行/远足”；芯片电气特性表中指电压、电流或温度偏离正常标称范围的瞬态波动或过冲偏移。"
    },
    {
      "word": "pitch",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "引脚间距（中心距）",
      "enEx": "The LQFP100 package has a 0.5 mm lead pitch, requiring careful solder paste stencil design to prevent bridges.",
      "zhEx": "LQFP100 封装的引脚中心距为 0.5 mm，需要精细设计钢网开孔以防止连锡桥接。",
      "note": "日常义为“音高/沥青/推销”；封装与连接器手册中专指相邻引脚或焊盘中心到中心的距离（如 2.54 mm 排针、0.5 mm QFP）。"
    },
    {
      "word": "footprint",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "PCB 封装焊盘 / 内存占用空间",
      "enEx": "Verify the recommended PCB land pattern footprint in the datasheet and keep the RTOS RAM footprint under 8 KB.",
      "zhEx": "核对数据手册推荐的 PCB 焊盘封装图形，并将 RTOS 的 RAM 占用控制在 8 KB 以内。",
      "note": "日常义为“脚印”；硬件里指器件在 PCB 上的焊盘占位图（封装），嵌入式软件里则指固件占用的 Flash/RAM 体积。"
    },
    {
      "word": "outline",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "封装外形尺寸图 / 板框",
      "enEx": "Refer to the Mechanical Data section for the QFN48 package outline dimensions and exposed thermal pad tolerances.",
      "zhEx": "请参阅机械尺寸章节，查看 QFN48 封装外形尺寸及底部散热焊盘公差。",
      "note": "日常义为“大纲/提纲”；数据手册 Mechanical Data 中指芯片封装的三维机械外形图纸，PCB 设计中 board outline 指板框轮廓。"
    },
    {
      "word": "drop-in replacement",
      "pos": "短语",
      "group": "熟词僻义",
      "full": "",
      "zh": "原位直接替代（无需改板改代码）",
      "enEx": "The STM32F407VG is a pin-to-pin drop-in replacement for the STM32F405VG in the same LQFP100 package.",
      "zhEx": "同为 LQFP100 封装时，STM32F407VG 可作为 STM32F405VG 的引脚兼容原位直接替代器件。",
      "note": "日常义为“顺道拜访式替换”；选型与国产替代中指封装、引脚定义和电气特性完全兼容，直接焊上即可顶替原芯片的料号。"
    },
    {
      "word": "compromise",
      "pos": "v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "损害 / 危及（性能或安全性）",
      "enEx": "Routing high-speed clock traces beneath the analog ground plane will compromise ADC SNR performance.",
      "zhEx": "在模拟地平面下方走高速时钟线会损害 ADC 的信噪比性能。",
      "note": "日常义为“妥协/折中”；技术手册中多作及物动词，意为“破坏/削弱可靠性或安全性”，如 compromise signal integrity。"
    },
    {
      "word": "spread",
      "pos": "n./v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "参数离散范围 / 扩频（降 EMI）",
      "enEx": "Enable spread-spectrum clock generation (SSCG) on the main PLL to attenuate radiated EMI peaks.",
      "zhEx": "在主 PLL 上使能扩频时钟生成（SSCG），以衰减辐射电磁干扰峰值。",
      "note": "日常义为“传播/涂抹”；手册里既指同批次器件参数的离散分布（part-to-part spread），也指把时钟能量展宽以过 EMC 的扩频技术。"
    },
    {
      "word": "slope",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "斜率（压摆率/温度曲线斜率）",
      "enEx": "The internal temperature sensor exhibits an average slope of 2.5 mV/°C across the operating temperature range.",
      "zhEx": "内部温度传感器在整个工作温度范围内的平均斜率为 2.5 mV/°C。",
      "note": "日常义为“斜坡”；传感器与开关电源手册中指输出电压随物理量变化的灵敏度斜率，或 PWM 斜坡补偿（slope compensation）。"
    },
    {
      "word": "drift",
      "pos": "n./v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "漂移（温漂/时漂/零漂）",
      "enEx": "Select a voltage reference with a temperature drift below 10 ppm/°C to maintain 16-bit ADC accuracy.",
      "zhEx": "选择温漂低于 10 ppm/°C 的电压基准，以维持 16 位 ADC 的采样精度。",
      "note": "日常义为“漂流”；硬件手册中指零点、增益或时钟频率随温度、时间或老化产生的缓慢偏移，是传感器与时钟精度的核心指标。"
    },
    {
      "word": "deviation",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "偏差 / 频偏（偏离标称值）",
      "enEx": "Ensure the UART baud rate deviation between transmitter and receiver remains within 2% to avoid framing errors.",
      "zhEx": "需确保收发双方的 UART 波特率偏差控制在 2% 以内，以免发生帧错误。",
      "note": "日常义为“背离/越轨”；工程手册中指实际值与标称目标值之间的误差（如波特率偏差、FSK 频偏、统计标准差）。"
    },
    {
      "word": "flush",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "冲刷 / 清空（缓存、FIFO 或流水线）",
      "enEx": "Flush the TX FIFO and wait for the BUSY flag to clear before reconfiguring the SPI clock polarity.",
      "zhEx": "在重新配置 SPI 时钟极性之前，应先清空发送 FIFO 并等待 BUSY 标志清零。",
      "note": "日常义为“冲厕所/脸红”；嵌入式里指把缓存脏数据写回内存（Cache flush），或彻底丢弃清空 FIFO/串口缓冲/指令流水线。"
    },
    {
      "word": "stall",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "停顿 / 堵转 / 端点停止握手",
      "enEx": "The USB device returns a STALL handshake packet when an unsupported control request is received on EP0.",
      "zhEx": "当端点 0 收到不支持的控制请求时，USB 设备会返回 STALL 握手包。",
      "note": "日常义为“摊位/熄火”；CPU 中指流水线因等待内存而停顿，USB 协议中指错误停止状态，电机控制中指堵转。"
    },
    {
      "word": "starvation",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "饥饿（任务或外设长期得不到调度/数据）",
      "enEx": "High-priority polling tasks without blocking delays can cause CPU starvation for lower-priority RTOS threads.",
      "zhEx": "高优先级轮询任务若不加阻塞延时，会导致低优先级 RTOS 线程陷入 CPU 饥饿。",
      "note": "日常义为“饥饿/饿死”；操作系统与总线仲裁中指低优先级任务或 DMA 通道长期抢不到资源而无法推进，如总线饥饿或音频流断流。"
    },
    {
      "word": "race (condition)",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "竞态条件（时序竞争引发的隐患）",
      "enEx": "Use atomic bit-set/reset registers (BSRR) instead of read-modify-write on ODR to prevent race conditions with ISRs.",
      "zhEx": "应使用原子置位/复位寄存器（BSRR）替代对 ODR 的读-改-写，以避免与中断服务程序产生竞态条件。",
      "note": "日常义为“赛跑/种族”；并发与硬件时序中指结果依赖于线程/中断执行先后顺序或信号到达微小时间差的隐蔽 Bug。"
    },
    {
      "word": "yield",
      "pos": "v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "主动让出 CPU（触发任务切换）",
      "enEx": "Call taskYIELD() or portYIELD_FROM_ISR() to trigger a PendSV context switch to a higher-priority ready task.",
      "zhEx": "调用 taskYIELD() 或 portYIELD_FROM_ISR() 以触发 PendSV 上下文切换，转入更高优先级的就绪任务。",
      "note": "日常义为“产量/屈服/让行”；RTOS 中专指当前任务主动放弃剩余时间片、让调度器切换任务，芯片制造中名词则指“良率”。"
    },
    {
      "word": "preempt",
      "pos": "v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "抢占（高优先级打断低优先级）",
      "enEx": "In NVIC, an interrupt with a numerically lower preemption priority can preempt an active ISR immediately.",
      "zhEx": "在 NVIC 中，抢占优先级数值更小的中断可以立即打断正在执行的中断服务程序。",
      "note": "日常义为“先发制人/预先占有”；Cortex-M NVIC 与 RTOS 调度中专指高优先级中断或任务强行剥夺低优先级执行权的机制。"
    },
    {
      "word": "throttle",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "节流 / 降频限速（限流保护）",
      "enEx": "When the junction temperature exceeds 105 °C, the thermal manager throttles the CPU frequency to prevent damage.",
      "zhEx": "当结温超过 105 °C 时，热管理模块会对 CPU 降频限速以防止器件损坏。",
      "note": "日常义为“油门/掐脖子”；嵌入式里指主动限制时钟频率、发热功耗或网络/日志发送速率，如温控降频（thermal throttling）。"
    },
    {
      "word": "clamp",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "钳位（限制电压或数值不越界）",
      "enEx": "Internal ESD clamping diodes clamp input transients to VDD + 0.3 V and VSS - 0.3 V.",
      "zhEx": "内部 ESD 钳位二极管将输入瞬态电压限制在 VDD + 0.3 V 与 VSS - 0.3 V 之间。",
      "note": "日常义为“夹具/夹紧”；硬件中指用二极管或 TVS 将节点电压死死限幅在安全区间内，控制算法里也指把输出值限幅在上下界内。"
    },
    {
      "word": "swing",
      "pos": "n./v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "摆幅（信号最大变化幅度）",
      "enEx": "This rail-to-rail op-amp delivers an output voltage swing within 15 mV of both supply rails under a 10 kΩ load.",
      "zhEx": "该轨到轨运放在 10 kΩ 负载下，输出电压摆幅可逼近正负电源轨 15 mV 以内。",
      "note": "日常义为“秋千/摆动”；模拟与高速接口手册中指输出或输入信号能达到的最高与最低电平跨度（如差分摆幅、输出摆幅）。"
    },
    {
      "word": "rail",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "电源轨（供电电压母线）",
      "enEx": "The power sequencing controller ensures the 1.2 V core rail ramps up before the 3.3 V I/O rail.",
      "zhEx": "上电时序控制器确保 1.2 V 内核电源轨先于 3.3 V I/O 电源轨上升。",
      "note": "日常义为“铁轨/栏杆”；硬件电源设计中专指某一路供电网络（如 3.3 V rail、核心电源轨），rail-to-rail 即“轨到轨”。"
    },
    {
      "word": "shield / shielding",
      "pos": "n./v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "屏蔽（电磁屏蔽罩）/ 扩展板",
      "enEx": "Terminate the RS-485 cable shield to chassis ground at a single point to prevent ground loops.",
      "zhEx": "将 RS-485 电缆屏蔽层在单点接到机壳地，以避免形成地环路。",
      "note": "日常义为“盾牌”；硬件 EMC 中指金属屏蔽罩或线缆屏蔽层，而在 Arduino/Nucleo 生态里 Shield 也特指叠插式功能扩展板。"
    },
    {
      "word": "skew",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "偏斜 / 时滞（信号到达时间差）",
      "enEx": "Length-match the SDIO data lines to keep trace-to-trace skew below 100 ps at 50 MHz.",
      "zhEx": "对 SDIO 数据线做等长布线，以在 50 MHz 下将线间时序偏斜控制在 100 ps 以内。",
      "note": "日常义为“歪斜/曲解”；高速数字与时钟树设计中指同一组同步信号或差分对因走线长度不同导致的到达时间差。"
    },
    {
      "word": "jitter",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "抖动（时钟或边沿时间随机波动）",
      "enEx": "Excessive PLL clock jitter degrades high-speed ADC effective number of bits (ENOB) at high input frequencies.",
      "zhEx": "过大的 PLL 时钟抖动会劣化高速 ADC 在高频输入下的有效位数（ENOB）。",
      "note": "日常义为“紧张不安/颤抖”；时序与通信手册中指时钟跳变沿相对理想时刻的短期随机偏移，RT 系统中也指中断响应时间抖动。"
    },
    {
      "word": "ripple",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "纹波（直流电源上的周期波动）",
      "enEx": "Add a low-ESR ceramic capacitor at the buck output to keep peak-to-peak voltage ripple below 20 mV.",
      "zhEx": "在降压转换器输出端增加低 ESR 陶瓷电容，以将峰峰值电压纹波控制在 20 mV 以下。",
      "note": "日常义为“涟漪/波纹”；电源手册中专指叠加在直流输出上的周期性交流波动（多由开关频率或整流引起），直接影响模拟电路精度。"
    },
    {
      "word": "ringing",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "振铃（边沿跳变后的衰减振荡）",
      "enEx": "Insert a 33 Ω series termination resistor near the SPI clock driver to damp high-frequency ringing on the trace.",
      "zhEx": "在 SPI 时钟驱动端附近串接一颗 33 Ω 源端匹配电阻，以抑制走线上的高频振铃。",
      "note": "日常义为“铃声响”；信号完整性中指高速跳变沿因阻抗失配与寄生电感电容引起的衰减振荡，严重时会导致时钟误触发多采一次。"
    },
    {
      "word": "overshoot",
      "pos": "n./v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "过冲 / 超调（冲过目标高值）",
      "enEx": "Limiting GPIO slew rate via OSPEEDR reduces signal overshoot on long un-terminated PCB traces.",
      "zhEx": "通过 OSPEEDR 降低 GPIO 压摆率，可减小未端接长 PCB 走线上的信号过冲。",
      "note": "日常义为“射过头/冲出跑道”；硬件中指上升沿瞬间超过高电平稳态值的尖峰，PID 控制中指响应曲线首次冲过设定值的超调量。"
    },
    {
      "word": "undershoot",
      "pos": "n./v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "下冲（跌破低电平或地电位）",
      "enEx": "Severe negative undershoot below VSS - 0.5 V can forward-bias substrate diodes and corrupt adjacent analog channels.",
      "zhEx": "低于 VSS - 0.5 V 的严重负向下冲可能使衬底二极管正偏，从而破坏相邻模拟通道的采样值。",
      "note": "日常义为“未达到目标”；信号完整性中专指下降沿跌破低电平（甚至低于 GND 出现负压）的瞬态尖峰，常与 overshoot 成对出现。"
    },
    {
      "word": "debounce",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "消抖 / 去抖（滤除机械弹跳）",
      "enEx": "Apply a 20 ms software debounce timer before registering a mechanical push-button press event.",
      "zhEx": "在确认机械按键按下事件前，先施加 20 ms 的软件消抖定时。",
      "note": "日常义为“消除反弹”；嵌入式里专指通过 RC 滤波或定时延时，消除机械开关/继电器闭合瞬间几毫秒内的电平抖动毛刺。"
    },
    {
      "word": "margin",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "裕量 / 余量（安全冗余空间）",
      "enEx": "Verify at least 3 ns of setup and hold timing margin across worst-case voltage and temperature corners.",
      "zhEx": "应在最坏电压与温度条件下验证建立和保持时间至少保留 3 ns 的时序裕量。",
      "note": "日常义为“页边距/利润率”；工程设计中指实际性能离失效极限之间的安全冗余，常见如噪声裕量、相位裕量（phase margin）和时序裕量。"
    },
    {
      "word": "derating",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "降额（留出可靠度安全折扣）",
      "enEx": "Apply a 50% voltage derating rule to ceramic capacitors to mitigate DC bias capacitance loss and extend lifetime.",
      "zhEx": "对陶瓷电容采用 50% 电压降额设计规范，以减轻直流偏置容值衰减并延长使用寿命。",
      "note": "日常义为“降低评级”；硬件可靠性设计中指刻意让元器件工作在低于手册额定耐压/功率/温度的条件下，以换取高可靠性。"
    },
    {
      "word": "budget",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "预算（功耗/时序/链路损耗总额）",
      "enEx": "The total system power budget in battery mode is 150 µW, leaving 40 µW for the sensor subsystem.",
      "zhEx": "电池供电模式下的系统总功耗预算为 150 µW，其中分配给传感器子系统的额度为 40 µW。",
      "note": "日常义为“财务预算”；嵌入式工程中常用于非金钱资源的量化分配，如功耗预算（power budget）、CPU 算力预算、射频链路预算。"
    },
    {
      "word": "overhead",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "额外开销（协议头/切换耗时等）",
      "enEx": "Using DMA with circular double buffering significantly reduces CPU interrupt overhead during continuous ADC sampling.",
      "zhEx": "在连续 ADC 采样中使用循环双缓冲 DMA，可显著降低 CPU 的中断处理开销。",
      "note": "日常义为“头顶的/企业固定管理费”；计算机与嵌入式中指完成有效任务之外附带的额外时间、内存或报文头字节消耗。"
    },
    {
      "word": "trap",
      "pos": "n./v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "陷阱 / 异常捕获（陷入异常）",
      "enEx": "Enable DIV_0_TRP in the CCR register to trap integer divide-by-zero operations as UsageFault exceptions.",
      "zhEx": "使能 CCR 寄存器中的 DIV_0_TRP 位，可将整数除零操作捕获为 UsageFault 异常。",
      "note": "日常义为“捕兽夹/圈套”；CPU 架构中指由指令主动触发或错误引发的同步异常陷入（将控制权转交内核或异常处理程序）。"
    },
    {
      "word": "panic",
      "pos": "n./v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "内核恐慌（致命错误停机）",
      "enEx": "If a corrupted heap pointer is detected, the firmware triggers a kernel panic, dumps the call stack, and resets.",
      "zhEx": "若检测到堆指针损坏，固件会触发内核恐慌，转储调用栈并执行复位。",
      "note": "日常义为“惊慌失措”；Linux 内核与嵌入式 RTOS 中指遇到无法恢复的致命错误时主动停止运行并打印崩溃现场的保护机制。"
    },
    {
      "word": "probe",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "探测（驱动匹配初始化）/ 示波器探头",
      "enEx": "The Linux I2C driver probe() callback reads the WHO_AM_I register to verify the IMU chip is present on the bus.",
      "zhEx": "Linux I2C 驱动的 probe() 回调函数会读取 WHO_AM_I 寄存器，以确认总线上存在该 IMU 芯片。",
      "note": "日常义为“探查/探测器”；硬件测试中指万用表/示波器探头，Linux/Zephyr 驱动框架中专指设备匹配后执行硬件检测与初始化的函数。"
    },
    {
      "word": "bind",
      "pos": "v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "绑定（将驱动/端口/引脚关联起来）",
      "enEx": "The device tree compatible string binds the SPI flash node to the generic JEDEC flash driver at boot.",
      "zhEx": "设备树中的 compatible 字符串在启动时将该 SPI Flash 节点绑定到通用 JEDEC 闪存驱动。",
      "note": "日常义为“捆绑/约束”；嵌入式软件中指把驱动与设备节点、Socket 与 IP 端口、或软件抽象对象与物理外设实例建立映射关联。"
    },
    {
      "word": "stub",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "桩函数（占位代码）/ PCB 残桩走线",
      "enEx": "Avoid long PCB trace stubs on CAN or USB differential lines, and provide weak stub functions for unused syscalls.",
      "zhEx": "避免在 CAN 或 USB 差分线上留下过长的 PCB 走线残桩，并为未使用的系统调用提供弱定义的桩函数。",
      "note": "日常义为“树桩/票根”；高速 PCB 中指分支末端的未端接残桩（易引起反射），软件开发中指用于占位或单元测试的空壳函数。"
    },
    {
      "word": "hook",
      "pos": "n./v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "钩子函数（系统回调插槽）",
      "enEx": "Implement vApplicationIdleHook() to place the Cortex-M4 core into WFI sleep mode whenever no task is ready.",
      "zhEx": "实现 vApplicationIdleHook() 钩子函数，在无就绪任务时使 Cortex-M4 内核进入 WFI 睡眠模式。",
      "note": "日常义为“挂钩/钓鱼钩”；RTOS 与协议栈中指框架预留给用户的回调入口，允许在不改源码的情况下插入自定义逻辑（如栈溢出钩子）。"
    },
    {
      "word": "pending",
      "pos": "adj.",
      "group": "熟词僻义",
      "full": "",
      "zh": "挂起的（已触发但尚未响应的）",
      "enEx": "Clear the EXTI pending register bit by writing 1 to EXTI_PR; otherwise the interrupt remains pending.",
      "zhEx": "向 EXTI_PR 写入 1 以清除外部中断挂起位，否则该中断会一直保持挂起状态。",
      "note": "日常义为“待定/即将发生的”；中断控制器中专指事件已发生并置位标志，但因被屏蔽或高优先级占用而尚未进入 ISR 处理的状态。"
    },
    {
      "word": "acknowledge",
      "pos": "v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "应答（ACK）/ 确认并清除中断",
      "enEx": "After sending the 7-bit slave address, the I2C master waits for the slave to pull SDA low to acknowledge receipt.",
      "zhEx": "发送 7 位从机地址后，I2C 主机等待从机拉低 SDA 以应答确认收到。",
      "note": "日常义为“承认/致谢”；通信协议中指发回 ACK 信号确认收包成功，中断处理中也指通过清标志向控制器确认已受理该中断。"
    },
    {
      "word": "escalate",
      "pos": "v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "升级（异常升级为硬错误）",
      "enEx": "If MemManage, BusFault, or UsageFault is disabled, any occurrence automatically escalates to a HardFault.",
      "zhEx": "若 MemManage、BusFault 或 UsageFault 未使能，一旦发生对应异常将自动升级为 HardFault。",
      "note": "日常义为“逐步升级/恶化”；ARM Cortex-M 架构中专指可配置异常未启用或在同级异常中再出错时，被硬件强制提升为 HardFault 处理。"
    },
    {
      "word": "corrupt / corrupted",
      "pos": "v./adj.",
      "group": "熟词僻义",
      "full": "",
      "zh": "破坏 / 损坏的（数据或内存被踩坏）",
      "enEx": "An unexpected power loss during a Flash sector erase can leave the configuration block corrupted.",
      "zhEx": "在 Flash 扇区擦除过程中意外掉电，可能导致配置数据块损坏。",
      "note": "日常义为“腐败的/堕落的”；嵌入式与计算机中几乎都指内存踩踏、总线错误或掉电导致的数据/栈/文件系统内容损坏错乱。"
    },
    {
      "word": "runaway",
      "pos": "n./adj.",
      "group": "熟词僻义",
      "full": "",
      "zh": "失控（热失控 / 程序跑飞）",
      "enEx": "Use an independent watchdog (IWDG) to recover from software runaway and NTC thermistors to prevent thermal runaway.",
      "zhEx": "使用独立看门狗（IWDG）从程序跑飞中恢复，并用 NTC 热敏电阻防止电池或功率管热失控。",
      "note": "日常义为“离家出走/逃跑的”；硬件电源与电池管理中特指温度正反馈导致烧毁的“热失控”，固件中指指针错乱导致的“程序跑飞”。"
    },
    {
      "word": "harden / hardened",
      "pos": "v./adj.",
      "group": "熟词僻义",
      "full": "",
      "zh": "加固（抗辐射/防攻击/高可靠强化）",
      "enEx": "Aerospace-grade radiation-hardened MCUs incorporate triple modular redundancy to resist single-event upsets.",
      "zhEx": "宇航级抗辐射加固 MCU 采用三模冗余设计，以抵御单粒子翻转效应。",
      "note": "日常义为“变硬”；芯片手册中指抗辐射加固（rad-hard）或安全防篡改加固，系统工程中也指关闭调试口等安全强化（hardening）。"
    },
    {
      "word": "freeze",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "冻结（调试暂停外设时钟）/ 死机卡死",
      "enEx": "Set DBG_IWDG_STOP in DBGMCU_APB1_FZ to freeze the watchdog counter when the core is halted at a breakpoint.",
      "zhEx": "将 DBGMCU_APB1_FZ 中的 DBG_IWDG_STOP 置位，以便内核停在断点时冻结看门狗计数器。",
      "note": "日常义为“结冰/冰冻”；STM32 调试手册中专指单步断点时暂停定时器/看门狗计数的冻结机制，故障排查中也指系统界面卡死。"
    },
    {
      "word": "coalesce",
      "pos": "v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "合并（中断合并 / 空闲内存块合并）",
      "enEx": "Enable Ethernet RX interrupt coalescing to batch multiple incoming frames into a single CPU interrupt.",
      "zhEx": "使能以太网接收中断合并，将多个到达的数据帧打包触发单次 CPU 中断。",
      "note": "日常义为“联合/愈合”；网卡与高速外设中指把高频碎中断合并以降低 CPU 负载，内存分配器中也指把相邻空闲块合并防碎片。"
    },
    {
      "word": "pad / padding",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "焊盘 / 芯片压焊块 / 结构体填充字节",
      "enEx": "The compiler inserts 2 bytes of padding between a uint16_t and a uint32_t field to maintain 4-byte alignment.",
      "zhEx": "编译器会在 uint16_t 与 uint32_t 成员之间插入 2 字节填充，以维持 4 字节对齐。",
      "note": "日常义为“软垫/笔记本”；硬件里指 PCB 焊盘或芯片内部 I/O 压焊块，C 语言与协议解析里指为满足内存对齐或分块加密插入的填充字节。"
    },
    {
      "word": "pack / packed",
      "pos": "v./adj.",
      "group": "熟词僻义",
      "full": "",
      "zh": "紧凑打包（取消结构体对齐填充）",
      "enEx": "Mark wire-protocol header structs with __attribute__((packed)) so field offsets match the exact byte stream layout.",
      "zhEx": "使用 __attribute__((packed)) 修饰通信协议头结构体，使成员偏移与字节流布局严格一致。",
      "note": "日常义为“打包行李”；C 嵌入式开发中指禁止编译器插入对齐填充字节，或把多个小位宽数据压缩拼装进一个 32 位寄存器字。"
    },
    {
      "word": "align / alignment",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "对齐（地址对齐 / PWM 中心对齐）",
      "enEx": "DMA burst transfers require the source and destination addresses to be aligned to the transfer word size.",
      "zhEx": "DMA 突发传输要求源地址与目的地址均按传输字宽对齐。",
      "note": "日常义为“排成直线/结盟”；嵌入式中高频用于内存地址对齐（防 UsageFault）、ADC 数据左右对齐及定时器边沿/中心对齐 PWM。"
    },
    {
      "word": "truncate / truncation",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "截断（舍弃高位或低位比特）",
      "enEx": "Assigning a 32-bit timer capture value to a uint16_t variable silently truncates the upper 16 bits.",
      "zhEx": "将 32 位定时器捕获值赋给 uint16_t 变量会静默截断高 16 位。",
      "note": "日常义为“砍去顶端/缩短”；定点数运算、类型转换与字符串拷贝中指直接砍掉多余的高位或小数低位而不做四舍五入，易引精度或溢出坑。"
    },
    {
      "word": "wrap-around",
      "pos": "n./v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "回绕 / 翻转回零（环形溢出）",
      "enEx": "Using unsigned subtraction (now - start >= timeout) handles 32-bit SysTick counter wrap-around safely.",
      "zhEx": "使用无符号减法（now - start >= timeout）可安全处理 32 位 SysTick 计数器的回绕溢出。",
      "note": "日常义为“环绕包裹”；定时器计数器、无符号整数和环形缓冲区（Ring Buffer）中指计数达到最大值后自动回到 0 继续计数。"
    },
    {
      "word": "saturate / saturation",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "饱和（运算钳位不回绕 / 磁芯或三极管饱和）",
      "enEx": "The Cortex-M4 SSAT instruction saturates signed results to the target bit width instead of wrapping around.",
      "zhEx": "Cortex-M4 的 SSAT 指令会将有符号结果饱和钳位在目标位宽内，而不会发生回绕。",
      "note": "日常义为“浸透/饱和”；DSP 定点运算中指溢出时卡在最大/最小值不翻转，硬件中指电感磁饱和（感量骤降）或三极管进入饱和导通区。"
    },
    {
      "word": "clip / clipping",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "削波 / 削顶失真（信号被截平）",
      "enEx": "If the microphone preamp gain is set too high, loud transients will cause hard clipping at the ADC full-scale input.",
      "zhEx": "若麦克风前级增益设置过高，大音量瞬态信号会在 ADC 满量程输入处发生硬削波失真。",
      "note": "日常义为“回形针/剪辑”；模拟电路与音频/传感器采集中指波形幅值超过电源轨或量程上限，波峰被硬生生切平造成失真。"
    },
    {
      "word": "decay",
      "pos": "n./v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "衰减 / 续流衰减模式（步进电机）",
      "enEx": "Configure the stepper driver in mixed decay mode to balance coil current regulation and audible motor noise.",
      "zhEx": "将步进电机驱动器配置为混合衰减模式，以兼顾绕组电流精度与电机可听噪声。",
      "note": "日常义为“腐烂/衰退”；硬件手册中指电容放电、信号包络衰减，以及步进电机驱动芯片极常见的快衰减（fast decay）与慢衰减模式。"
    },
    {
      "word": "bleed (resistor)",
      "pos": "n./v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "泄放（电阻）/ 放掉残余电荷",
      "enEx": "A 100 kΩ bleed resistor across the bulk capacitor discharges stored energy safely after power removal.",
      "zhEx": "在大容量滤波电容两端并联一颗 100 kΩ 泄放电阻，可在断电后安全释放残余电荷。",
      "note": "日常义为“流血/放血”；电源与高压硬件设计中专指为电容提供缓慢放电通路的泄放电阻，防止断电后触电或芯片上电复位异常。"
    },
    {
      "word": "bias",
      "pos": "n./v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "偏置（直流工作点电压/电流）",
      "enEx": "Apply a VDD/2 DC bias to the AC-coupled sensor signal so it stays within the single-supply ADC input range.",
      "zhEx": "为交流耦合的传感器信号施加 VDD/2 直流偏置，使其落在单电源 ADC 的输入量程内。",
      "note": "日常义为“偏见/倾向”；模拟电路中指设定静态工作点的直流偏置电压/电流（如运放输入偏置电流 IB），也是 MLCC 容值下降的直流偏压。"
    },
    {
      "word": "drain",
      "pos": "n./v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "漏极（MOSFET）/ 耗尽（排空队列或电池）",
      "enEx": "Wait for the UART TX shift register to drain completely before disabling the RS-485 driver enable pin.",
      "zhEx": "在关闭 RS-485 驱动器使能引脚之前，应等待 UART 发送移位寄存器中的数据全部排空发完。",
      "note": "日常义为“排水管/排干”；硬件里指 MOSFET 的漏极（如 open-drain 开漏），软件里指把缓冲区数据发送排空，功耗上也指电池消耗。"
    },
    {
      "word": "gate",
      "pos": "v./n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "门控（开关时钟）/ 栅极（MOSFET）",
      "enEx": "Gate off unused peripheral clocks in the RCC_AHB1ENR register to minimize dynamic power consumption.",
      "zhEx": "在 RCC_AHB1ENR 寄存器中关断未使用外设的时钟门控，以尽量降低动态功耗。",
      "note": "日常义为“大门”；芯片架构中作动词专指时钟门控（clock gating，按需开关时钟省电），在 MOSFET 中名词指控制导通的“栅极”。"
    },
    {
      "word": "aperture",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "孔径（ADC 采样保持时间窗口）",
      "enEx": "Low aperture jitter in the ADC track-and-hold circuit is critical when digitizing high-frequency analog waveforms.",
      "zhEx": "在对高频模拟波形进行数字化时，ADC 采样保持电路的低孔径抖动至关重要。",
      "note": "日常义为“相机光圈/孔隙”；高速 ADC 手册中指采样开关断开瞬间的延迟与时间窗不确定性（aperture delay / jitter），钢网中也指开孔。"
    },
    {
      "word": "ground bounce",
      "pos": "短语",
      "group": "熟词僻义",
      "full": "",
      "zh": "地弹（地电位瞬态抬升）",
      "enEx": "Simultaneous switching of multiple high-speed GPIO outputs can induce ground bounce across package bond-wire inductance.",
      "zhEx": "多个高速 GPIO 输出同时翻转会在封装键合线电感上感应出地弹噪声。",
      "note": "字面义为“地面反弹”；高速数字电路中指大电流瞬间经寄生接地电感回流，导致芯片内部地电位相对 PCB 地抬升，甚至引发逻辑误判。"
    },
    {
      "word": "fan-out",
      "pos": "n.",
      "group": "熟词僻义",
      "full": "",
      "zh": "扇出（驱动负载数量 / BGA 过孔引出）",
      "enEx": "Use a clock buffer when the required fan-out exceeds the capacitive drive capability of the MCU MCO pin.",
      "zhEx": "当所需扇出数量超过 MCU MCO 引脚的容性驱动能力时，应使用时钟缓冲器。",
      "note": "日常义为“呈扇形展开”；数字电路中指一个输出端能稳定驱动的后级输入端数量，BGA PCB 布线中则指从焊盘打孔向外引出走线的操作。"
    },
    {
      "word": "pull (strong/weak)",
      "pos": "n./v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "强/弱上下拉（上拉或下拉电阻驱动力度）",
      "enEx": "The internal 40 kΩ weak pull-up is too slow for 400 kHz Fast-mode I2C; add external 2.2 kΩ strong pull-up resistors.",
      "zhEx": "内部 40 kΩ 弱上拉对 400 kHz 快速模式 I2C 来说过慢，需外接 2.2 kΩ 强上拉电阻。",
      "note": "日常义为“拉扯”；硬件中电阻值越小拉动能力越强（strong pull，上升沿快但耗电大），MCU 内部通常提供几十 kΩ 的弱上下拉（weak pull）。"
    },
    {
      "word": "populate / depopulate (DNP)",
      "pos": "v.",
      "group": "熟词僻义",
      "full": "",
      "zh": "贴装 / 不贴装（空焊预留位）",
      "enEx": "Populate R12 with a 0 Ω jumper to select external clock input, and depopulate (DNP) Y1 along with C14 and C15.",
      "zhEx": "贴装 0 Ω 跳线电阻 R12 以选择外部时钟输入，同时将晶振 Y1 以及 C14、C15 设为不贴装（DNP）。",
      "note": "日常义为“居住于/使人口减少”；原理图与 BOM 表中专指 SMT 产线是否焊接某颗元器件，DNP（Do Not Populate）即预留焊盘不贴件。"
    },
    {
      "word": "hysteresis",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "迟滞（电压回差）",
      "enEx": "The NRST pin features a Schmitt trigger input with 200 mV typical hysteresis.",
      "zhEx": "NRST 引脚内置施密特触发器输入，典型迟滞电压为 200 mV。",
      "note": "上升翻转阈值高于下降翻转阈值，形成回差带，用于抑制按键抖动或电源、复位引脚上的毛刺干扰。"
    },
    {
      "word": "dissipation",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "功耗；耗散功率",
      "enEx": "The maximum total power dissipation must not exceed the package limit at the specified ambient temperature.",
      "zhEx": "在规定环境温度下，芯片总耗散功率不得超过封装允许的最大上限。",
      "note": "线性稳压器 LDO 选型必算指标：PD = (Vin - Vout) × Iload，压差大、电流高时极易触发过温关断。"
    },
    {
      "word": "ambient temperature",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "环境温度（TA）",
      "enEx": "All electrical characteristics are guaranteed over an ambient temperature range of -40 °C to +85 °C unless otherwise specified.",
      "zhEx": "除非另有说明，所有电气特性均在 -40 °C 至 +85 °C 环境温度范围内保证满足。",
      "note": "工业级器件通常标定 -40~85 °C 或 -40~105 °C；密闭外壳内温度往往高于外部室温，设计需留热余量。"
    },
    {
      "word": "junction temperature",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "结温（TJ）",
      "enEx": "Continuous operation above the maximum junction temperature of 125 °C may permanently degrade device reliability.",
      "zhEx": "持续在 125 °C 最大结温以上工作可能会永久性地降低器件可靠性。",
      "note": "芯片内部半导体结点的真实温度，按 TJ = TA + PD × RθJA 估算，任何工况下都不能超过绝对最大结温。"
    },
    {
      "word": "thermal resistance",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "热阻（RθJA / RθJC）",
      "enEx": "The junction-to-ambient thermal resistance RθJA for the LQFP100 package on a 4-layer JEDEC PCB is 43 °C/W.",
      "zhEx": "LQFP100 封装在四层 JEDEC 标准测试板上的结到环境热阻 RθJA 为 43 °C/W。",
      "note": "热阻越小散热越强；评估热设计时不能只看手册值，还需通过增大铜箔面积、打散热过孔降低实测热阻。"
    },
    {
      "word": "impedance",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "阻抗",
      "enEx": "The external analog source impedance must be kept below 50 kΩ to achieve 12-bit ADC accuracy at maximum sampling rate.",
      "zhEx": "外部模拟信号源阻抗须低于 50 kΩ，才能在最高采样率下达到 12 位 ADC 精度。",
      "note": "包含电阻与电抗；高速信号线（如 USB 90 Ω 差分）需阻抗匹配，ADC 前端源阻抗过大时须增大采样周期或加运放缓冲。"
    },
    {
      "word": "capacitance",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "电容量；容值",
      "enEx": "The total bus capacitance on each I2C line shall not exceed 400 pF in Fast-mode operation.",
      "zhEx": "在快速模式下，每条 I2C 总线的总电容不得超过 400 pF。",
      "note": "选型时除标称容值外，还要关注 MLCC 的直流偏置衰减效应以及 GPIO/晶振引脚自身输入电容对时序的影响。"
    },
    {
      "word": "inductance",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "电感量；感值",
      "enEx": "Minimize loop inductance in the buck converter switching path to reduce voltage ringing and EMI.",
      "zhEx": "应尽量减小降压转换器开关回路的电感量，以抑制电压振铃和电磁干扰。",
      "note": "DC-DC 选电感要兼顾感值与饱和电流；PCB 电源回流路径过长会引入寄生电感，造成地弹和开关尖峰。"
    },
    {
      "word": "reactance",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "电抗（感抗/容抗）",
      "enEx": "At high frequencies, the capacitive reactance of the decoupling capacitor decreases until its self-resonant frequency is reached.",
      "zhEx": "在高频下，去耦电容的容抗随频率升高而减小，直至达到其自谐振频率。",
      "note": "电抗随频率变化：电容容抗高频小、电感感抗高频大，这是设计 RC 滤波器、去耦网络和磁珠滤波的物理基础。"
    },
    {
      "word": "transconductance",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "跨导（gm）",
      "enEx": "The HSE crystal oscillator requires a minimum transconductance gm of 25 mA/V to guarantee reliable startup across temperature.",
      "zhEx": "外部高速晶振电路要求最小跨导 gm 为 25 mA/V，以保证全温范围内可靠起振。",
      "note": "输出电流变化与输入电压变化之比，单位 A/V 或 S；MCU 选配晶振时用 gm 与 gm_crit 比值核算起振增益裕量。"
    },
    {
      "word": "parasitic",
      "pos": "adj.",
      "group": "电气与热参数",
      "full": "",
      "zh": "寄生的",
      "enEx": "Long PCB traces between the crystal and the OSC_IN/OSC_OUT pins introduce parasitic capacitance and inductance.",
      "zhEx": "晶振与 OSC_IN/OSC_OUT 引脚之间的过长 PCB 走线会引入寄生电容和寄生电感。",
      "note": "布线、过孔、焊盘都会带来非预期的寄生参数，高速时钟、射频和精密运放反馈节点必须短走线并挖空下方参考铜皮。"
    },
    {
      "word": "stray capacitance",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "杂散电容",
      "enEx": "Account for approximately 3 pF to 5 pF of PCB stray capacitance when calculating the external crystal load capacitors.",
      "zhEx": "计算外部晶振负载电容时，应计入约 3 pF 至 5 pF 的 PCB 杂散电容。",
      "note": "计算晶振匹配电容公式 CL = (C1×C2)/(C1+C2) + Cstray，忽略杂散电容会导致晶振频偏超标，影响 UART/CAN 通信。"
    },
    {
      "word": "leakage current",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "漏电流",
      "enEx": "The input leakage current on standard I/O pins is typically ±50 nA and shall not exceed ±1 µA at 85 °C.",
      "zhEx": "标准 I/O 引脚的输入漏电流典型值为 ±50 nA，在 85 °C 下不超过 ±1 µA。",
      "note": "电池供电低功耗产品的头号杀手；高阻分压采样电阻不能选太大，否则引脚漏电流会引入显著电压误差并缩短续航。"
    },
    {
      "word": "current injection",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "电流注入（引脚钳位电流）",
      "enEx": "Negative current injection on any I/O pin must be limited to -5 mA to avoid disturbing adjacent ADC channels.",
      "zhEx": "任意 I/O 引脚上的负向注入电流必须限制在 -5 mA 以内，以免干扰相邻 ADC 通道。",
      "note": "当外部信号低于 VSS 或高于 VDD 触发 ESD 保护二极管导通即产生注入电流，会造成 MCU 邻近模拟通道读数严重漂移。"
    },
    {
      "word": "inrush current",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "浪涌电流；上电冲击电流",
      "enEx": "Large bulk decoupling capacitors can cause high inrush current during hot-plugging, triggering upstream overcurrent protection.",
      "zhEx": "大容量储能去耦电容在热插拔时会产生很大的浪涌电流，可能触发上级过流保护。",
      "note": "USB 设备和热插拔模块常见问题，可通过限流开关（Load Switch）软启动、串联 NTC 或限制总输入容值来抑制。"
    },
    {
      "word": "susceptibility",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "敏感度；抗扰脆弱性（EMS）",
      "enEx": "Proper power supply decoupling and a solid ground plane significantly reduce the microcontroller's electromagnetic susceptibility.",
      "zhEx": "合理的电源去耦和完整的地平面可显著降低微控制器的电磁敏感度。",
      "note": "EMC 测试核心概念，敏感度越低说明芯片越不容易被外部射频、群脉冲或静电干扰而死机、复位或采样错乱。"
    },
    {
      "word": "immunity",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "抗扰度；抗干扰能力",
      "enEx": "The CAN transceiver provides high immunity against electrical fast transients (EFT) and RF interference per IEC 61000-4.",
      "zhEx": "该 CAN 收发器满足 IEC 61000-4 标准，对电快速瞬变脉冲群（EFT）和射频干扰具有高抗扰度。",
      "note": "与 susceptibility 相对，抗扰度越高越好；工业现场设备需重点核查 EFT、浪涌和传导抗扰度等级是否达标。"
    },
    {
      "word": "emission",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "电磁发射；辐射干扰（EMI）",
      "enEx": "Enabling the spread-spectrum clock generator reduces peak electromagnetic emission at harmonics of the system clock.",
      "zhEx": "启用扩频时钟发生器可降低系统时钟各次谐波处的峰值电磁发射。",
      "note": "过认证（CE/FCC）时高频时钟与开关电源最容易辐射超标，固件可调低 GPIO 翻转速度（OSPEEDR）来压低 EMI。"
    },
    {
      "word": "disturbance",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "扰动；干扰",
      "enEx": "The brownout detector prevents erratic code execution during severe power supply disturbances.",
      "zhEx": "欠压检测器可在电源出现严重扰动时防止程序跑飞或异常执行。",
      "note": "常见于 EMC 与电源章节，指加在电源轨或信号线上的瞬时噪声、跌落或耦合干扰，软硬件需配合看门狗和滤波兜底。"
    },
    {
      "word": "transient",
      "pos": "n./adj.",
      "group": "电气与热参数",
      "full": "",
      "zh": "瞬态（的）；瞬变脉冲",
      "enEx": "The LDO exhibits a maximum output voltage undershoot of 45 mV during a 10 mA to 300 mA load transient.",
      "zhEx": "当负载发生 10 mA 到 300 mA 瞬态阶跃时，该 LDO 的最大输出电压下冲为 45 mV。",
      "note": "既指负载/输入突变时的动态响应（Load/Line Transient），也指感性负载关断或雷击引起的瞬态高压脉冲，需用 TVS 钳位。"
    },
    {
      "word": "electrostatic discharge",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "静电放电（ESD）",
      "enEx": "All pins are rated for ±2000 V electrostatic discharge under the Human Body Model (HBM) and ±500 V under CDM.",
      "zhEx": "所有引脚均满足人体模型（HBM）±2000 V 和带电器件模型（CDM）±500 V 的静电放电耐压等级。",
      "note": "芯片级 HBM/CDM 仅保生产焊接安全，对外裸露接口（USB、按键、RS-485）必须额外在端口就近放系统级 ESD 保护二极管。"
    },
    {
      "word": "decoupling",
      "pos": "n./adj.",
      "group": "电气与热参数",
      "full": "",
      "zh": "去耦；退耦",
      "enEx": "Each VDD/VSS pair must be decoupled with a 100 nF ceramic capacitor placed as close as possible to the supply pins.",
      "zhEx": "每对 VDD/VSS 引脚必须就近放置一颗 100 nF 陶瓷电容进行去耦。",
      "note": "PCB 布局铁律：每个电源引脚旁紧贴 0.1 µF 电容，优先走“电源→电容焊盘→芯片引脚”，为高频开关电流提供最短局部回路。"
    },
    {
      "word": "attenuation",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "衰减",
      "enEx": "The internal digital decimation filter provides more than 65 dB stopband attenuation at 50 Hz and 60 Hz.",
      "zhEx": "内部数字抽取滤波器在 50 Hz 和 60 Hz 阻带处提供超过 65 dB 的衰减。",
      "note": "常用分贝（dB）表示，-20 dB 代表幅值衰减为 1/10；设计抗混叠滤波器或选型 Σ-Δ ADC 抑制工频干扰时重点关注。"
    },
    {
      "word": "distortion",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "失真",
      "enEx": "The audio DAC achieves a total harmonic distortion plus noise (THD+N) of -85 dB at 1 kHz full-scale output.",
      "zhEx": "该音频 DAC 在 1 kHz 满量程输出时的总谐波失真加噪声（THD+N）达到 -85 dB。",
      "note": "模拟链路的保真度核心指标，运放输出靠近电源轨削波或压摆率不足时都会导致波形严重失真。"
    },
    {
      "word": "harmonic",
      "pos": "n./adj.",
      "group": "电气与热参数",
      "full": "",
      "zh": "谐波（的）",
      "enEx": "Fast signal rise times generate high-order harmonics that can couple into nearby sensitive analog traces.",
      "zhEx": "过快的信号上升时间会产生高次谐波，可能耦合进邻近的敏感模拟走线。",
      "note": "方波时钟由基波与奇次谐波叠加而成；降低驱动强度或串接 22~33 Ω 阻尼电阻可有效削弱高频谐波辐射。"
    },
    {
      "word": "monotonic",
      "pos": "adj.",
      "group": "电气与热参数",
      "full": "",
      "zh": "单调的（无失码/递增）",
      "enEx": "The 12-bit DAC is guaranteed monotonic over the entire operating temperature range with no missing codes.",
      "zhEx": "该 12 位 DAC 在整个工作温度范围内保证单调递增且无失码。",
      "note": "闭环控制（如电机 PID、温控环路）极为看重 ADC/DAC 单调性；若不单调，输入增大输出反而减小，会引发系统振荡。"
    },
    {
      "word": "settling time",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "建立时间；稳定时间",
      "enEx": "The DAC output settling time to within ±1 LSB for a full-scale step into a 50 pF load is 3 µs maximum.",
      "zhEx": "在 50 pF 负载下，DAC 满量程阶跃输出稳定至 ±1 LSB 以内的最大建立时间为 3 µs。",
      "note": "切换多路模拟开关、更改 PGA 增益或更新 DAC 后，固件必须等待超过建立时间再采样或触发动作，否则读数偏离真值。"
    },
    {
      "word": "offset error",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "失调误差；零点偏移误差",
      "enEx": "The ADC uncalibrated offset error is ±2 LSB typical and can be reduced to below ±0.5 LSB after self-calibration.",
      "zhEx": "ADC 未校准时的失调误差典型值为 ±2 LSB，执行自校准后可降至 ±0.5 LSB 以内。",
      "note": "输入为零时输出不为零的平移误差；通过短接输入测零点并在固件中减去偏置，是最简单有效的零点校准手段。"
    },
    {
      "word": "gain error",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "增益误差",
      "enEx": "Gain error specifies the deviation of the actual transfer function slope from the ideal straight line after offset removal.",
      "zhEx": "增益误差表征扣除失调后，实际传输函数斜率相对于理想直线的偏差。",
      "note": "导致满量程读数成比例偏大或偏小，通常由基准电压精度和内部电阻失配引起，量产时需用两点校准系数修正。"
    },
    {
      "word": "linearity",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "线性度",
      "enEx": "The Hall-effect current sensor maintains ±0.5% linearity across the full ±30 A measurement range.",
      "zhEx": "该霍尔电流传感器在整个 ±30 A 量程内保持 ±0.5% 的线性度。",
      "note": "失调和增益误差容易靠两点校准消除，但非线性误差难以靠线性公式修正，传感器和 ADC 选型时非线性指标更关键。"
    },
    {
      "word": "differential non-linearity",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "微分非线性（DNL）",
      "enEx": "A differential non-linearity (DNL) strictly greater than -1 LSB guarantees that the ADC has no missing codes.",
      "zhEx": "微分非线性（DNL）严格大于 -1 LSB 可确保该 ADC 不存在失码现象。",
      "note": "衡量相邻两个数字码之间实际台阶宽度与理想 1 LSB 的偏差；DNL ≤ -1 LSB 时就会丢失某些量化码值。"
    },
    {
      "word": "integral non-linearity",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "积分非线性（INL）",
      "enEx": "The 12-bit SAR ADC exhibits a maximum integral non-linearity (INL) of ±2.5 LSB at VREF+ = 3.3 V.",
      "zhEx": "在 VREF+ = 3.3 V 条件下，该 12 位 SAR ADC 的最大积分非线性（INL）为 ±2.5 LSB。",
      "note": "所有 DNL 误差的累积结果，反映实际转换曲线偏离理想直线的最大弯曲度，直接决定高精度测量系统的绝对误差底线。"
    },
    {
      "word": "unadjusted error",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "未校准总误差（TUE）",
      "enEx": "Total unadjusted error (TUE) combines offset, gain, DNL, and INL errors into a single worst-case specification of ±5 LSB.",
      "zhEx": "总未校准误差（TUE）综合了失调、增益、DNL 和 INL 误差，最坏情况指标为 ±5 LSB。",
      "note": "不做任何软件校准时 ADC 直接读数的最坏偏差上限；快速评估方案是否满足精度需求时，先看 TUE 最靠谱。"
    },
    {
      "word": "calibration",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "校准；标定",
      "enEx": "Perform an internal ADC calibration after every power-up or whenever the ambient temperature changes significantly.",
      "zhEx": "每次上电后或环境温度发生显著变化时，应执行一次内部 ADC 校准。",
      "note": "如 STM32 的 VREFINT 校准值存放在系统 Flash 只读区，固件读取该出厂校准字即可反推实际 VDDA 供电电压。"
    },
    {
      "word": "tolerance",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "容差；公差",
      "enEx": "Use 1% tolerance metal-film resistors for the feedback divider to keep the regulator output within specification.",
      "zhEx": "反馈分压电路应使用 1% 容差的金属膜电阻，以确保稳压器输出电压处于规格范围内。",
      "note": "元器件标称值的允许制造偏差，如电阻 ±1%、晶振 ±20 ppm、内部 RC 振荡器 ±1%；最坏情况分析必须叠加器件容差。"
    },
    {
      "word": "resolution",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "分辨率",
      "enEx": "The ADC supports configurable resolution of 12-bit, 10-bit, 8-bit, or 6-bit to trade off precision for conversion speed.",
      "zhEx": "该 ADC 支持 12 位、10 位、8 位或 6 位可配置分辨率，以便在精度与转换速度之间权衡。",
      "note": "仅代表最小可分辨台阶（如 12 位 = 4096 级），不等于准确度；受噪声影响，有效位数 ENOB 往往低于标称分辨率。"
    },
    {
      "word": "accuracy",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "准确度；精度",
      "enEx": "The internal voltage reference provides ±1.5% initial accuracy over the -40 °C to +85 °C temperature range.",
      "zhEx": "内部电压基准在 -40 °C 至 +85 °C 温度范围内提供 ±1.5% 的初始准确度。",
      "note": "衡量测量结果与真实物理值之间的接近程度；高分辨率但基准漂移大的 ADC 依然准确度很差。"
    },
    {
      "word": "precision",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "精密度；重复精度",
      "enEx": "High precision resistors with low temperature coefficient are required for bridge-based strain gauge amplifiers.",
      "zhEx": "惠斯通电桥应变片放大电路需要使用低温漂的高精密度电阻。",
      "note": "强调多次重复测量结果的一致性与离散度（低噪声、小抖动）；在英文手册中常与 accuracy 区分，前者重稳定、后者重准确。"
    },
    {
      "word": "sensitivity",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "灵敏度",
      "enEx": "The MEMS accelerometer has a typical sensitivity of 16384 LSB/g when configured for the ±2 g full-scale range.",
      "zhEx": "当配置为 ±2 g 满量程时，该 MEMS 加速度计的典型灵敏度为 16384 LSB/g。",
      "note": "传感器输出变化量与输入物理量之比，固件将原始 ADC/寄存器码值换算为工程单位（如 g、°C、mA）时的核心除数。"
    },
    {
      "word": "threshold",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "阈值；门限",
      "enEx": "The programmable voltage detector (PVD) generates an interrupt when VDD drops below the selected threshold of 2.9 V.",
      "zhEx": "当 VDD 跌落至所选 2.9 V 阈值以下时，可编程电压检测器（PVD）会触发中断。",
      "note": "数字接口重点核对 VIL/VIH 输入高低电平阈值，确认 3.3 V 与 5 V 器件直连时是否满足双向逻辑电平兼容条件。"
    },
    {
      "word": "cutoff frequency",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "截止频率（-3 dB 频率）",
      "enEx": "Place an external RC low-pass filter with a 10 kHz cutoff frequency ahead of the ADC input to suppress switching noise.",
      "zhEx": "在 ADC 输入前端放置截止频率为 10 kHz 的外部 RC 低通滤波器以抑制开关噪声。",
      "note": "信号幅度衰减至 -3 dB（约 0.707 倍）的临界频率，一阶 RC 滤波按 fc = 1 / (2πRC) 计算，兼顾滤波与响应速度。"
    },
    {
      "word": "breakdown voltage",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "击穿电压（VBR）",
      "enEx": "Select a TVS diode whose minimum breakdown voltage exceeds the maximum continuous operating voltage of the bus.",
      "zhEx": "选型 TVS 二极管时，其最小击穿电压必须高于总线的最大持续工作电压。",
      "note": "稳压管和 TVS 选型关键：反向截止电压 VRWM 应高于供电上限，击穿电压 VBR 留有余量，同时钳位电压 VC 要低于后级芯片耐压。"
    },
    {
      "word": "reverse-biased",
      "pos": "adj.",
      "group": "电气与热参数",
      "full": "",
      "zh": "反向偏置的",
      "enEx": "Under normal operating conditions, the internal ESD protection diodes remain reverse-biased and draw negligible current.",
      "zhEx": "在正常工作条件下，内部 ESD 保护二极管保持反向偏置，几乎不消耗电流。",
      "note": "一旦外部引脚输入电压高于 VDD 超过一个二极管压降，原本反偏的保护二极管就会正向导通，甚至给未上电的 MCU 倒灌供电。"
    },
    {
      "word": "forward voltage",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "正向压降（VF）",
      "enEx": "The Schottky barrier diode features a low forward voltage of 0.32 V typical at a forward current of 1 A.",
      "zhEx": "该肖特基势垒二极管在 1 A 正向电流下的典型正向压降仅为 0.32 V。",
      "note": "决定串联防反接二极管、续流二极管和 LED 限流电阻的功耗与压降；注意 VF 具有负温度系数，高温时会略微下降。"
    },
    {
      "word": "dropout voltage",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "压差；最小输入输出压差（VDO）",
      "enEx": "The low-dropout regulator maintains a regulated 3.3 V output with a maximum dropout voltage of 210 mV at 500 mA load.",
      "zhEx": "该低压差稳压器在 500 mA 负载下的最大压差为 210 mV，可维持 3.3 V 稳压输出。",
      "note": "单节锂电池（4.2 V 放电至 3.4 V）转 3.3 V 时必须选超低压差 LDO；若 Vin - Vout 小于 VDO，LDO 将失稳且纹波抑制比骤降。"
    },
    {
      "word": "load regulation",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "负载调整率",
      "enEx": "The DC-DC converter achieves ±0.5% load regulation as the output current varies from 10 mA to 2 A.",
      "zhEx": "当输出电流从 10 mA 变化到 2 A 时，该 DC-DC 转换器的负载调整率达到 ±0.5%。",
      "note": "反映负载电流大幅波动时电源输出电压稳不稳定；无线模块（Wi-Fi/4G）发射瞬间拉大电流时，负载调整率差会导致 MCU 欠压复位。"
    },
    {
      "word": "line regulation",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "线性调整率；输入电压调整率",
      "enEx": "Line regulation is specified at 0.02%/V typical over an input supply range of 4.5 V to 24 V.",
      "zhEx": "在 4.5 V 至 24 V 输入供电范围内，线性调整率典型值为 0.02%/V。",
      "note": "衡量输入电源电压波动（如电池电量下降或车载 12 V 波动）对输出电压精度的影响，数值越小说明稳压器抗输入波动越强。"
    },
    {
      "word": "slew rate",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "压摆率；转换速率（SR）",
      "enEx": "The operational amplifier offers a minimum slew rate of 10 V/µs, preventing large-signal triangular distortion.",
      "zhEx": "该运算放大器提供不低于 10 V/µs 的压摆率，可避免大信号输出时产生三角波失真。",
      "note": "运放输出电压能跟随变化的最大斜率，单位 V/µs；在高速 GPIO 或通信收发器中也指可控边沿压摆率，用于折中速度与 EMI。"
    },
    {
      "word": "rise time",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "上升时间（tr）",
      "enEx": "In I2C Fast-mode, the maximum allowable signal rise time measured from 30% to 70% of VDD is 300 ns.",
      "zhEx": "在 I2C 快速模式下，从 30% 到 70% VDD 测得的信号最大允许上升时间为 300 ns。",
      "note": "示波器抓取 I2C/SPI 波形必测项；I2C 上拉电阻阻值过大或总线电容过重会导致上升沿变成慢斜坡，引发从机采样错误。"
    },
    {
      "word": "fall time",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "下降时间（tf）",
      "enEx": "The output fall time is 4 ns typical with a 30 pF capacitive load when the GPIO speed is set to Very High.",
      "zhEx": "当 GPIO 速度设为超高速且容性负载为 30 pF 时，输出下降时间典型值为 4 ns。",
      "note": "开漏输出由内部 MOSFET 主动下拉，下降时间通常远快于上升时间；若下降沿过陡产生严重下冲振铃，可调低输出驱动档位。"
    },
    {
      "word": "duty cycle",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "占空比",
      "enEx": "The external clock input must maintain a duty cycle between 45% and 55% to satisfy internal PLL timing requirements.",
      "zhEx": "外部时钟输入的占空比必须保持在 45% 至 55% 之间，以满足内部锁相环的时序要求。",
      "note": "高电平时间占整个周期的比例；除了 PWM 调光/调速控制外，很多高速 ADC 和双沿采样接口对时钟占空比也有严格限制。"
    },
    {
      "word": "common-mode",
      "pos": "adj.",
      "group": "电气与热参数",
      "full": "",
      "zh": "共模的",
      "enEx": "The instrumentation amplifier supports an input common-mode voltage range from -0.2 V to +26 V with 100 dB CMRR.",
      "zhEx": "该仪表放大器支持 -0.2 V 至 +26 V 的输入共模电压范围，共模抑制比达 100 dB。",
      "note": "高端电流采样（High-side）选运放必须检查输入共模电压是否覆盖母线电压，否则芯片会饱和甚至烧毁。"
    },
    {
      "word": "differential input",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "差分输入",
      "enEx": "Configuring the ADC channel in differential input mode rejects common-mode noise coupled onto long sensor cables.",
      "zhEx": "将 ADC 通道配置为差分输入模式，可有效抑制长传感器线缆上耦合的共模噪声。",
      "note": "只放大两根输入线之间的电压差，天然抵消共模干扰，广泛应用于称重电桥、热电偶、RS-485 和 CAN 总线。"
    },
    {
      "word": "single-ended",
      "pos": "adj.",
      "group": "电气与热参数",
      "full": "",
      "zh": "单端的",
      "enEx": "In single-ended mode, each analog input voltage is measured relative to the analog ground reference VSSA.",
      "zhEx": "在单端模式下，每个模拟输入电压均以模拟地参考 VSSA 为基准进行测量。",
      "note": "只需一根信号线与公共地线，节省引脚和布线空间，但抗地电位漂移和长距离干扰能力弱于差分信号。"
    },
    {
      "word": "crossover voltage",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "交叉电压（差分交点电压）",
      "enEx": "The USB Full-Speed differential output signal crossover voltage VCRS must remain between 1.3 V and 2.0 V.",
      "zhEx": "USB 全速差分输出信号的交叉电压 VCRS 必须保持在 1.3 V 至 2.0 V 之间。",
      "note": "差分对 D+/D- 翻转交叉瞬间的电平，USB 眼图一致性测试关键项；差分走线不等长或串接电阻不匹配会导致 VCRS 超标。"
    },
    {
      "word": "brownout",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "欠压；电压跌落",
      "enEx": "Enable the internal brownout reset (BOR) to hold the CPU in reset whenever VDD falls below the safe operating threshold.",
      "zhEx": "启用内部欠压复位（BOR），当 VDD 跌落至安全工作阈值以下时将 CPU 保持在复位状态。",
      "note": "量产固件强烈建议在 Option Bytes 中开启适当档位的 BOR，避免电源缓降或瞬断时 CPU 跑飞误擦写内部 Flash/EEPROM。"
    },
    {
      "word": "power-up / power-down",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "上电 / 掉电",
      "enEx": "During power-up and power-down sequences, VDDA must never differ from VDD by more than 300 mV.",
      "zhEx": "在上电和掉电时序过程中，VDDA 与 VDD 之间的电压差绝不能超过 300 mV。",
      "note": "多电源轨芯片（如 MCU、FPGA、DDR）必须严格遵守手册规定的上下电顺序与斜率，否则易引发闩锁效应或无法启动。"
    },
    {
      "word": "supply supervisor",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "电源监控器；复位监控芯片",
      "enEx": "An external voltage supply supervisor asserts the active-low reset pulse for 200 ms after the 3.3 V rail stabilizes.",
      "zhEx": "外部电源监控芯片在 3.3 V 电源轨稳定后，仍会保持 200 ms 的低电平有效复位脉冲。",
      "note": "相比简易 RC 复位电路，专用电源监控芯片阈值精准、抗缓慢上电和短时掉电能力强，高可靠工业板卡必备。"
    },
    {
      "word": "open-drain",
      "pos": "adj./n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "开漏（输出）",
      "enEx": "I2C SDA and SCL pins must be configured as open-drain outputs with external pull-up resistors connected to the bus voltage.",
      "zhEx": "I2C 的 SDA 和 SCL 引脚必须配置为开漏输出，并通过外部上拉电阻接至总线电压。",
      "note": "只能主动拉低、不能主动输出高电平，支持多设备“线与”防短路，配合 5 V 耐压引脚还能轻松实现 3.3 V 到 5 V 电平转换。"
    },
    {
      "word": "push-pull",
      "pos": "adj./n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "推挽（输出）",
      "enEx": "Push-pull output mode provides symmetric source and sink drive capability for high-speed SPI clock and data lines.",
      "zhEx": "推挽输出模式提供对称的拉电流与灌电流驱动能力，适用于高速 SPI 时钟和数据线。",
      "note": "上下双 MOS 管交替导通，高低电平切换快、驱动强，但绝不能将两个推挽输出直接短接，否则一高一低会造成电源对地直通。"
    },
    {
      "word": "tri-state",
      "pos": "adj./n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "三态（高/低/高阻）",
      "enEx": "When chip select CS is deasserted, the SPI slave places its MISO output into a tri-state condition to release the shared bus.",
      "zhEx": "当片选信号 CS 撤销时，SPI 从机将 MISO 引脚置为三态以释放共享总线。",
      "note": "除 0 和 1 外增加高阻态，允许多外设共用同一数据总线（如 SPI MISO、并口数据线）而互不冲突。"
    },
    {
      "word": "high-impedance",
      "pos": "adj.",
      "group": "电气与热参数",
      "full": "",
      "zh": "高阻抗的；高阻态（Hi-Z）",
      "enEx": "After system reset, all general-purpose I/O pins default to high-impedance input mode except for the debug port pins.",
      "zhEx": "系统复位后，除调试口引脚外，所有通用 I/O 引脚均默认为高阻输入模式。",
      "note": "引脚等效断开，但处于悬空高阻输入时极易感应噪声引发额外漏电；驱动电机/继电器的控制脚外部须加下拉电阻防上电误动作。"
    },
    {
      "word": "Schmitt trigger",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "施密特触发器",
      "enEx": "Disable the digital Schmitt trigger by configuring unused analog pins in analog mode to eliminate shoot-through current.",
      "zhEx": "将模拟引脚配置为模拟模式以关闭数字施密特触发器，从而消除中间电平导致的直通电流。",
      "note": "带迟滞回差的整形输入级，擅长把缓慢变化或带毛刺的波形整成干净方波；但采样模拟电压时必须关闭它以免增大功耗。"
    },
    {
      "word": "pull-up / pull-down",
      "pos": "n./adj.",
      "group": "电气与热参数",
      "full": "",
      "zh": "上拉 / 下拉（电阻）",
      "enEx": "Each I/O pin integrates software-selectable weak internal pull-up and pull-down resistors with a typical value of 40 kΩ.",
      "zhEx": "每个 I/O 引脚内置软件可选的弱上拉和下拉电阻，典型阻值为 40 kΩ。",
      "note": "片内弱上拉约 30~50 kΩ，适合按键或固定默认电平，但用于高速 I2C 或强干扰场合驱动力太弱，必须外接 2.2~10 kΩ 电阻。"
    },
    {
      "word": "voltage divider",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "分压电路；电阻分压器",
      "enEx": "Use a precision resistor voltage divider to scale the 12 V battery input down into the 0 V to 3.3 V ADC measurement range.",
      "zhEx": "使用精密电阻分压器将 12 V 电池输入电压按比例衰减至 0 V 至 3.3 V 的 ADC 测量范围内。",
      "note": "电池电压检测常用方案；大阻值省电但等效源阻抗高，需在分压中点对地并一颗 10~100 nF 电容供 ADC 采样瞬时充电。"
    },
    {
      "word": "current limiter",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "限流器；限流电路",
      "enEx": "The integrated foldback current limiter restricts the output short-circuit current to 600 mA to protect the pass transistor.",
      "zhEx": "集成的折返式限流器将输出短路电流限制在 600 mA，以保护内部调整管。",
      "note": "USB 主机口和对外供电接口常配带可调限流阈值的电源开关，防止外设短路拖垮整机主电源。"
    },
    {
      "word": "overcurrent",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "过流（OCP）",
      "enEx": "When an overcurrent condition persists for more than 10 µs, the gate driver latches off and asserts the FAULT pin.",
      "zhEx": "当过流状态持续超过 10 µs 时，栅极驱动器锁存关断并拉低 FAULT 故障引脚。",
      "note": "电机驱动、电源芯片常支持打嗝（hiccup）或锁存（latch-off）过流保护；硬件保护响应快，适合配合 MCU 定时器刹车（BKIN）使用。"
    },
    {
      "word": "overvoltage",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "过压（OVP）",
      "enEx": "The input overvoltage protection disconnects the downstream load within 1 µs if VBUS exceeds 6.1 V.",
      "zhEx": "若 VBUS 超过 6.1 V，输入过压保护电路会在 1 µs 内断开后级负载。",
      "note": "防止适配器接错（如 5 V 口误插 12 V）或快充协议异常烧毁主板，常通过专用 OVP 芯片或稳压管加熔断器实现。"
    },
    {
      "word": "undervoltage",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "欠压（UVLO）",
      "enEx": "The undervoltage lockout (UVLO) circuit keeps the switching regulator disabled until VIN rises above 4.2 V.",
      "zhEx": "欠压锁定（UVLO）电路使开关稳压器保持关断，直到输入电压 VIN 升至 4.2 V 以上。",
      "note": "功率 MOSFET 在栅极驱动电压不足时处于半导通高阻区会瞬间烧管，UVLO 确保供电足够高才允许芯片开启驱动。"
    },
    {
      "word": "thermal shutdown",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "过温关断；热关断（TSD）",
      "enEx": "Thermal shutdown disables the output stage when the die temperature reaches 160 °C, with 20 °C of hysteresis before recovery.",
      "zhEx": "当芯片结温达到 160 °C 时，过温关断功能会关闭输出级，并具有 20 °C 回差后才自动恢复。",
      "note": "器件最后的保命防线，不能当成正常散热手段；若实测电源出现周期性掉电重启，往往是散热不足反复触发了热关断。"
    },
    {
      "word": "natural convection",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "自然对流（无风散热）",
      "enEx": "Thermal resistance values in Table 12 are measured in still air under natural convection without an external heatsink.",
      "zhEx": "表 12 中的热阻数值是在无外加散热片、静止空气自然对流条件下测得的。",
      "note": "指无风扇强制风冷的常规环境；若机箱密闭无法形成空气对流，实际温升会比手册自然对流测试板的数据更高。"
    },
    {
      "word": "endurance",
      "pos": "n.",
      "group": "电气与热参数",
      "full": "",
      "zh": "擦写寿命；耐久度",
      "enEx": "The embedded Flash memory guarantees a minimum endurance of 10,000 erase/program cycles at TA = 85 °C.",
      "zhEx": "内置 Flash 存储器在 TA = 85 °C 下保证至少 10,000 次擦写循环寿命。",
      "note": "高频保存参数到片内 Flash 极易写穿寿命，固件必须做磨损均衡（Wear Leveling），或改用 100 万次寿命的 EEPROM/FRAM。"
    },
    {
      "word": "capacitive load",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "容性负载",
      "enEx": "Standard operational amplifiers may become unstable and oscillate when directly driving a capacitive load exceeding 100 pF.",
      "zhEx": "直接驱动超过 100 pF 的容性负载时，普通运算放大器可能失稳并产生自激振荡。",
      "note": "长屏蔽电缆和大容量采样保持电容都属于容性负载；运放驱动大容性负载时通常在输出端串入 10~100 Ω 隔离电阻稳定相位裕度。"
    },
    {
      "word": "resistive load",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "阻性负载",
      "enEx": "Output voltage swing is specified as VDD - 0.1 V with a 10 kΩ resistive load connected to mid-supply.",
      "zhEx": "在连接 10 kΩ 阻性负载至半电源电位时，输出电压摆幅规格为 VDD - 0.1 V。",
      "note": "输出级拉灌电流越大、负载电阻越小，轨到轨运放和 GPIO 输出高/低电平偏离电源轨越多，选型时须核对对应 RL 条件。"
    },
    {
      "word": "driving current",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "驱动电流",
      "enEx": "Although a single GPIO supports up to 20 mA driving current, the sum of all I/O currents must not exceed 120 mA.",
      "zhEx": "尽管单个 GPIO 最高支持 20 mA 驱动电流，但所有 I/O 引脚的总电流之和不得超过 120 mA。",
      "note": "常见硬件翻车点：只看单脚上限 20 mA，同时点亮十几颗 LED 导致整颗芯片 VDD/VSS 总电流超标引发复位或发热。"
    },
    {
      "word": "feedback resistor",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "反馈电阻",
      "enEx": "Keep the feedback resistor network close to the FB pin to prevent switching noise from coupling into the control loop.",
      "zhEx": "应将反馈电阻网络紧靠 FB 引脚放置，防止开关噪声耦合进稳压控制环路。",
      "note": "DC-DC 和运放的 FB/反相端均为高阻敏感节点，反馈电阻必须紧贴引脚且避开电感和 SW 开关节点，否则易引起输出纹波大或振荡。"
    },
    {
      "word": "ceramic capacitor",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "陶瓷电容（MLCC）",
      "enEx": "A 2.2 µF X7R or X5R ceramic capacitor with low ESR is required on the VCAP pin to stabilize the internal core regulator.",
      "zhEx": "VCAP 引脚必须外接一颗低 ESR 的 2.2 µF X7R 或 X5R 陶瓷电容，以稳定内部内核稳压器。",
      "note": "去耦和电源滤波主力；注意区分介质：精密定时/晶振用 C0G(NP0)，电源滤波用 X5R/X7R，避免用温漂和压偏极差的 Y5V。"
    },
    {
      "word": "Schottky diode",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "肖特基二极管",
      "enEx": "Use a low-VF Schottky diode for the asynchronous buck converter freewheeling path to maximize conversion efficiency.",
      "zhEx": "异步降压转换器的续流路径应选用低正向压降的肖特基二极管，以提高转换效率。",
      "note": "正向压降低、反向恢复极快，适合续流和双电源“或门”合路；但高温反向漏电流较大，低功耗电池电路需特别核算漏电。"
    },
    {
      "word": "ground plane",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "地平面；接地层",
      "enEx": "Provide an uninterrupted solid ground plane directly beneath high-speed traces and analog circuits to minimize return-path impedance.",
      "zhEx": "在高速信号线和模拟电路正下方提供连续完整的地平面，以最小化回流路径阻抗。",
      "note": "四层板最核心的 EMC 与信号完整性保障；高速差分线、时钟线严禁跨地平面分割槽，否则回流绕路会产生强烈天线辐射。"
    },
    {
      "word": "power domain",
      "pos": "n. phr.",
      "group": "电气与热参数",
      "full": "",
      "zh": "电源域",
      "enEx": "The RTC and backup registers reside in the VBAT power domain and retain data when the main VDD supply is removed.",
      "zhEx": "RTC 和备份寄存器位于 VBAT 电源域内，当主电源 VDD 断电时仍可保持数据不丢失。",
      "note": "现代 MCU 常划分为 VDD 主域、VDDA 模拟域、VCORE 内核域和 VBAT 备份域，低功耗休眠时可独立关断非必要电源域以大幅降耗。"
    },
    {
      "word": "multiplexed (muxed)",
      "pos": "adj.",
      "group": "外设与时序",
      "full": "",
      "zh": "复用的（地址/数据分时共用总线）",
      "enEx": "The FSMC supports multiplexed NOR Flash memories where the lower 16 address bits share pins with the data bus.",
      "zhEx": "FSMC 支持复用型 NOR Flash，其低 16 位地址线与数据总线共用引脚。",
      "note": "外接复用型存储芯片时需使能 FSMC_BCR 的 MUXEN 位，并用示波器确认 NADV 锁存有效期间地址线已稳定。"
    },
    {
      "word": "non-multiplexed",
      "pos": "adj.",
      "group": "外设与时序",
      "full": "",
      "zh": "非复用的（地址与数据线独立）",
      "enEx": "In non-multiplexed mode, separate address and data buses eliminate the need for an external address latch.",
      "zhEx": "在非复用模式下，独立的地址总线和数据总线无需外接地址锁存器。",
      "note": "驱动独立地址/数据引脚的 SRAM 或 8080 并口屏时关闭复用模式，可省去地址锁存阶段以缩短读写周期。"
    },
    {
      "word": "interleaved",
      "pos": "adj.",
      "group": "外设与时序",
      "full": "",
      "zh": "交替的（错相交替采样）",
      "enEx": "Three 12-bit ADCs deliver up to 7.2 MSPS in triple interleaved mode.",
      "zhEx": "三个 12 位 ADC 在三重交替模式下最高可实现 7.2 MSPS 采样率。",
      "note": "多个 ADC 按固定延迟周期轮流对同一模拟通道采样，使等效总采样率成倍提升，常用于高速波形采集。"
    },
    {
      "word": "simultaneous",
      "pos": "adj.",
      "group": "外设与时序",
      "full": "",
      "zh": "同步的（同时刻采样/更新）",
      "enEx": "Dual regular simultaneous mode converts two analog channels at the exact same instant using ADC1 and ADC2.",
      "zhEx": "双 ADC 规则同步模式利用 ADC1 和 ADC2 在同一时刻转换两个模拟通道。",
      "note": "电机 FOC 控制测三相电流或电力测量算功率因数时必须启用同步采样，消除通道间采样时间差引起的相位误差。"
    },
    {
      "word": "complementary",
      "pos": "adj.",
      "group": "外设与时序",
      "full": "",
      "zh": "互补的（反相成对输出）",
      "enEx": "Advanced-control timers TIM1 and TIM8 generate complementary PWM outputs with programmable dead-time insertion.",
      "zhEx": "高级控制定时器 TIM1 和 TIM8 可生成带可编程死区插入的互补 PWM 输出。",
      "note": "驱动半桥或三相全桥 MOSFET 时，CHx 与 CHxN 输出逻辑反相波形，且必须开启 MOE 主输出使能位才有波形。"
    },
    {
      "word": "dead time",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "死区时间",
      "enEx": "Dead time is inserted between complementary PWM transitions to prevent shoot-through current in the power bridge.",
      "zhEx": "在互补 PWM 翻转之间插入死区时间，可防止功率桥臂发生直通电流。",
      "note": "固件通过 BDTR 寄存器的 DTG 位设置死区，调试电机驱动时务必用双通道示波器量测上下管驱动沿间隙是否足够。"
    },
    {
      "word": "prescaler",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "预分频器",
      "enEx": "The 16-bit programmable prescaler divides the counter clock frequency on the fly by any factor between 1 and 65536.",
      "zhEx": "16 位可编程预分频器可实时将计数器时钟频率按 1 到 65536 的任意系数分频。",
      "note": "STM32 定时器分频系数等于 PSC 寄存器值加 1，新写入的 PSC 通常在下一个更新事件 UEV 时才生效。"
    },
    {
      "word": "auto-reload",
      "pos": "n./adj.",
      "group": "外设与时序",
      "full": "",
      "zh": "自动重装载（的）",
      "enEx": "When the counter reaches the auto-reload value in TIMx_ARR, it generates an update event and restarts counting.",
      "zhEx": "当计数器达到 TIMx_ARR 中的自动重装载值时，会产生更新事件并重新开始计数。",
      "note": "ARR 决定定时周期或 PWM 频率，动态调频时建议开启 ARPE 预装载缓冲，避免当前周期内改写 ARR 引发毛刺。"
    },
    {
      "word": "upcounter / downcounter",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "向上计数器 / 向下计数器",
      "enEx": "The timer time-base unit can be configured as an upcounter, a downcounter, or a center-aligned up/down counter.",
      "zhEx": "定时器时基单元可配置为向上计数器、向下计数器或中心对齐的增减计数器。",
      "note": "普通边沿对齐 PWM 多用向上计数，而电机 SVPWM 常采用先增后减的中心对齐模式，以降低电流谐波与开关噪声。"
    },
    {
      "word": "free-running",
      "pos": "adj.",
      "group": "外设与时序",
      "full": "",
      "zh": "自由运行的（循环不停止计数）",
      "enEx": "A 32-bit free-running timer provides a continuous microsecond timebase for measuring elapsed intervals.",
      "zhEx": "32 位自由运行定时器可提供连续的微秒级时基，用于测量经过的时间间隔。",
      "note": "将 TIM2/TIM5 的 ARR 设为最大值 0xFFFFFFFF 即可自由溢出循环，用无符号减法计算时间差能天然免疫回绕。"
    },
    {
      "word": "one-pulse",
      "pos": "adj./n.",
      "group": "外设与时序",
      "full": "",
      "zh": "单脉冲（模式）",
      "enEx": "In one-pulse mode, the counter stops automatically at the next update event after generating a single programmable pulse.",
      "zhEx": "在单脉冲模式下，计数器在输出单个可编程脉冲后，于下一次更新事件自动停止。",
      "note": "置位 CR1 的 OPM 位可在外部触发后精准延时 CCR 再输出单次脉宽，适合可控硅移相触发或超声测距发波。"
    },
    {
      "word": "input capture",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "输入捕获",
      "enEx": "When a defined transition occurs on TI1, the current counter value is latched into the input capture register TIMx_CCR1.",
      "zhEx": "当 TI1 引脚出现指定跳变沿时，当前计数值会被锁存到输入捕获寄存器 TIMx_CCR1 中。",
      "note": "用硬件锁存跳变时刻比软件轮询精度高得多，常用于测量外部方波周期、占空比以及红外遥控解码。"
    },
    {
      "word": "output compare",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "输出比较",
      "enEx": "In output compare toggle mode, the OC1REF signal changes state each time the counter matches TIMx_CCR1.",
      "zhEx": "在输出比较翻转模式下，每当计数器值与 TIMx_CCR1 相等时，OC1REF 信号就会翻转电平。",
      "note": "借助单一定时器的多路 CCR 独立翻转输出，可生成多路不同频率或不同相位的脉冲序列来驱动步进电机。"
    },
    {
      "word": "quadrature (encoder)",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "正交（编码器）",
      "enEx": "The timer encoder interface decodes quadrature signals TI1 and TI2 to automatically track both position and direction.",
      "zhEx": "定时器编码器接口解码正交信号 TI1 和 TI2，自动跟踪位置与旋转方向。",
      "note": "A/B 两相相位差 90 度，硬件自动实现 4 倍频计数与正反转判向，无需 CPU 进外部中断，高速旋转也不易丢步。"
    },
    {
      "word": "incremental",
      "pos": "adj.",
      "group": "外设与时序",
      "full": "",
      "zh": "增量的（相对位移式）",
      "enEx": "TIM2 through TIM5 support direct connection to an incremental encoder without external glue logic.",
      "zhEx": "TIM2 至 TIM5 支持直接连接增量式编码器，无需额外外部逻辑电路。",
      "note": "增量式编码器掉电后不保存绝对位置，系统上电通常需要执行回零动作，或结合 Z 相索引脉冲标定原点。"
    },
    {
      "word": "hall-effect",
      "pos": "adj.",
      "group": "外设与时序",
      "full": "",
      "zh": "霍尔效应（传感器）的",
      "enEx": "The timer XOR input combines three Hall-effect sensor signals onto TI1 to time rotor commutation intervals.",
      "zhEx": "定时器的异或输入将三路霍尔传感器信号合并到 TI1，用于测量转子换相间隔。",
      "note": "配置 CR2 的 TI1S 位即可把 CH1/CH2/CH3 异或后送入捕获通道，任意一路霍尔电平翻转都能触发无刷电机换相。"
    },
    {
      "word": "oversampling",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "过采样",
      "enEx": "The USART receiver supports oversampling by 16 or by 8 to trade off clock tolerance against maximum baud rate.",
      "zhEx": "USART 接收器支持 16 倍或 8 倍过采样，用于在时钟容差与最高波特率之间权衡。",
      "note": "串口 16 倍过采样抗噪和容忍波特率偏差能力更强，而 ADC 软件或硬件过采样则可用采样率换取更高的有效位数。"
    },
    {
      "word": "quantization",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "量化",
      "enEx": "A 12-bit ADC divides the reference voltage into 4096 discrete levels, introducing up to ±0.5 LSB of quantization error.",
      "zhEx": "12 位 ADC 将参考电压划分为 4096 个离散电平，最多引入正负 0.5 LSB 的量化误差。",
      "note": "量化误差是模数转换的理论下限，增大参考电压波动余量或提高 ADC 分辨率可减小最小分辨电压步进。"
    },
    {
      "word": "dithering",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "抖动调制（加噪平滑量化误差）",
      "enEx": "Triangle-wave or pseudo-noise dithering can be superimposed on the DAC output to smooth quantization steps.",
      "zhEx": "可在 DAC 输出上叠加三角波或伪随机噪声抖动，以平滑量化阶梯。",
      "note": "在低分辨率 PWM 调光或 DAC 音频输出中，通过交替微调相邻占空比或注入微小噪声，可在滤除高频后提高等效分辨率。"
    },
    {
      "word": "spread spectrum",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "扩频（时钟展频降 EMI）",
      "enEx": "The main PLL includes a spread spectrum clock generator to reduce electromagnetic interference peaks.",
      "zhEx": "主 PLL 内置扩频时钟发生器，用于降低电磁干扰峰值。",
      "note": "通过 RCC_SSCGR 对主时钟做微小三角波频偏调制，把单频谐波能量摊平，EMC 辐射超标时可先尝试开启扩频。"
    },
    {
      "word": "prefetch",
      "pos": "n./v.",
      "group": "外设与时序",
      "full": "",
      "zh": "预取（指令预取）",
      "enEx": "Enabling the Flash prefetch buffer allows the CPU to fetch sequential instructions at zero wait-state speed.",
      "zhEx": "使能 Flash 预取缓冲后，CPU 可以接近零等待状态的速度顺序取指。",
      "note": "在 STM32F4 中开启 FLASH_ACR 的 PRFTEN 以及指令/数据缓存后，即使 Flash 插入 5 个等待周期，168 MHz 仍能满速跑代码。"
    },
    {
      "word": "wait state",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "等待周期 / 等待状态",
      "enEx": "At 168 MHz and 3.3 V supply, five Flash wait states must be programmed into FLASH_ACR before switching to the PLL.",
      "zhEx": "在 168 MHz 主频和 3.3 V 供电下，切换到 PLL 时钟前必须在 FLASH_ACR 中配置 5 个等待周期。",
      "note": "升频前忘设足够的 Flash 等待周期会导致取指错乱并立即触发 HardFault，降频时则应先切时钟再减等待周期。"
    },
    {
      "word": "dual-port",
      "pos": "adj.",
      "group": "外设与时序",
      "full": "",
      "zh": "双端口的（独立外设与存储器总线口）",
      "enEx": "Each STM32F4 DMA controller features a dual-port AHB architecture for concurrent peripheral and memory transfers.",
      "zhEx": "每个 STM32F4 DMA 控制器都采用双端口 AHB 架构，可并行执行外设端和存储器端传输。",
      "note": "双端口配合内置 4 字 FIFO 让 DMA 外设口和内存口解耦，能把字节外设数据打包成 32 位突发写入 SRAM，大幅省总线带宽。"
    },
    {
      "word": "circular buffer",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "环形缓冲区 / 循环缓冲",
      "enEx": "In DMA circular mode, the transfer counter reloads automatically to continuously fill a circular buffer.",
      "zhEx": "在 DMA 循环模式下，传输计数器自动重载，从而持续不断地填充环形缓冲区。",
      "note": "串口不定长接收或 ADC 连续采样常配 DMA 循环模式，结合半传输 HT 与传输完成 TC 中断即可实现无丢数流水处理。"
    },
    {
      "word": "double buffering",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "双缓冲（乒乓缓冲）",
      "enEx": "Double buffering uses two memory pointers so the CPU can process one buffer while DMA fills the other.",
      "zhEx": "双缓冲机制使用两个存储器指针，使 CPU 在处理一个缓冲区的同时 DMA 填充另一个缓冲区。",
      "note": "开启 DMA_SxCR 的 DBM 位后硬件自动在 M0AR 和 M1AR 间切换，音频 I2S 播放和摄像头 DCMI 采集必备，可彻底避免撕裂。"
    },
    {
      "word": "bus matrix",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "总线矩阵",
      "enEx": "The 32-bit multi-AHB bus matrix interconnects masters such as Cortex-M4 and DMA controllers to multiple slaves concurrently.",
      "zhEx": "32 位多 AHB 总线矩阵将 Cortex-M4 与 DMA 等主设备并发互联至多个从设备。",
      "note": "把 DMA 缓冲放到 SRAM2 而 CPU 栈放在 CCM 或 SRAM1，可通过总线矩阵完全并行访问，避免高负载下总线竞争降速。"
    },
    {
      "word": "arbitration",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "仲裁",
      "enEx": "The AHB bus matrix resolves concurrent master requests using a round-robin arbitration scheme.",
      "zhEx": "AHB 总线矩阵采用轮询仲裁机制解决多个主设备的并发访问请求。",
      "note": "不仅总线矩阵和 DMA 流之间存在优先级仲裁，I2C 与 CAN 总线也依赖线与电平实现非破坏性逐位硬件仲裁。"
    },
    {
      "word": "tail-chaining",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "尾链（中断背靠背无缝切换）",
      "enEx": "NVIC tail-chaining transitions directly from one ISR to a pending exception in 6 cycles without redundant stacking.",
      "zhEx": "NVIC 尾链机制可在 6 个周期内直接从一个中断服务程序切换至挂起异常，无需重复压栈出栈。",
      "note": "Cortex-M 硬件省去了前一个中断出栈再立刻为下一中断压栈的开销，显著提升高并发中断场景下的实时吞吐能力。"
    },
    {
      "word": "late-arriving",
      "pos": "adj./n.",
      "group": "外设与时序",
      "full": "",
      "zh": "迟到抢占（入栈期间高优中断接管）",
      "enEx": "If a higher-priority exception arrives during state saving, late-arriving logic redirects vector fetch to the higher-priority handler.",
      "zhEx": "若在压栈保存现场期间到达更高优先级的异常，迟到抢占逻辑会直接将取向量转向高优先级处理函数。",
      "note": "无需打断重来压栈即可抢占当前正在进入的低优先级中断，使关键实时中断（如故障保护）响应延迟压到最低。"
    },
    {
      "word": "nested",
      "pos": "adj.",
      "group": "外设与时序",
      "full": "",
      "zh": "嵌套的（高优先级可打断低优先级）",
      "enEx": "The Nested Vectored Interrupt Controller allows a higher-priority interrupt to preempt an active lower-priority ISR.",
      "zhEx": "嵌套向量中断控制器允许高优先级中断抢占正在执行的低优先级中断服务程序。",
      "note": "合理规划 NVIC 抢占优先级分组很关键，例如须让电机过流保护中断能嵌套打断耗时的串口或文件系统中断。"
    },
    {
      "word": "vectored",
      "pos": "adj.",
      "group": "外设与时序",
      "full": "",
      "zh": "向量化的（按中断向量表直接跳转）",
      "enEx": "Vectored interrupt handling fetches the ISR entry address directly from the vector table in hardware.",
      "zhEx": "向量化中断处理由硬件直接从中断向量表中读取对应的中断服务程序入口地址。",
      "note": "相比传统靠软件逐个查标志位判别中断源，硬件向量跳转省去分支开销；IAP 跳转 App 后务必重设 VTOR 向量表偏移。"
    },
    {
      "word": "edge-detector",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "边沿检测器",
      "enEx": "Each EXTI line includes an edge-detector circuit configurable for rising, falling, or both signal transitions.",
      "zhEx": "每条 EXTI 外部中断线都包含一个边沿检测器电路，可配置为上升沿、下降沿或双边沿触发。",
      "note": "机械按键抖动会产生数十次虚假边沿，若直接接外部中断应配合硬件 RC 滤波或软件定时消抖，避免频繁误触发。"
    },
    {
      "word": "rising edge / falling edge",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "上升沿 / 下降沿",
      "enEx": "Depending on CPOL and CPHA, SPI data is sampled on either the rising edge or the falling edge of SCK.",
      "zhEx": "根据 CPOL 和 CPHA 的配置，SPI 数据在 SCK 时钟的上升沿或下降沿被采样。",
      "note": "用示波器或逻辑分析仪排查 SPI、I2C 通信乱码时，首要核对数据跳变沿与接收端采样沿是否错开半个时钟周期。"
    },
    {
      "word": "pulse width",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "脉冲宽度 / 脉宽",
      "enEx": "The NRST pin requires a minimum low-level pulse width of 300 ns to guarantee a valid external system reset.",
      "zhEx": "NRST 引脚需要至少 300 ns 的低电平脉冲宽度，才能确保产生有效的外部系统复位。",
      "note": "数据手册中常标出复位、片选或触发信号的最小脉宽 tW，若抓波形发现脉宽不足或被滤波吞掉，外设将无响应。"
    },
    {
      "word": "resonator",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "谐振器（陶瓷/晶体谐振器）",
      "enEx": "The HSE clock can be driven by an external 4 to 26 MHz crystal or ceramic resonator.",
      "zhEx": "HSE 时钟可由外部 4 至 26 MHz 的石英晶体或陶瓷谐振器驱动。",
      "note": "陶瓷谐振器成本低、起振快且常内置负载电容，但温漂与频偏大于石英晶振，高精度 USB 或 CAN 通信应优先选石英晶振。"
    },
    {
      "word": "oscillator",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "振荡器",
      "enEx": "An internal 16 MHz RC oscillator provides the default system clock immediately after reset.",
      "zhEx": "内部 16 MHz RC 振荡器在芯片复位后立即提供默认的系统时钟。",
      "note": "外接有源晶振时需置位 RCC_CR 的 HSEBYP 旁路内部振荡器放大电路；片内 RC 振荡器无需外围元件但温漂较大。"
    },
    {
      "word": "phase-locked",
      "pos": "adj.",
      "group": "外设与时序",
      "full": "",
      "zh": "锁相的（相位与频率已锁定）",
      "enEx": "Software must poll the PLLRDY flag to verify that the clock synthesizer is phase-locked before selecting it as SYSCLK.",
      "zhEx": "软件必须轮询 PLLRDY 标志，确认时钟合成器已锁相后，才能将其切换为 SYSCLK。",
      "note": "未等 PLL 锁相稳定就强行切换系统时钟，会导致主频漂移甚至 CPU 死机，配置时钟树时务必加超时保护轮询。"
    },
    {
      "word": "lock time",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "锁定时间（PLL 锁相耗时）",
      "enEx": "The main PLL requires a typical lock time of 150 µs and a maximum of 300 µs after enabling PLLON.",
      "zhEx": "主 PLL 在使能 PLLON 后，典型锁定时间为 150 µs，最大为 300 µs。",
      "note": "低功耗 Stop 模式唤醒后芯片默认切回 HSI，重新使能 HSE 与 PLL 需计入起振与锁定时间，影响唤醒响应预算。"
    },
    {
      "word": "time base",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "时基（时间基准）",
      "enEx": "SysTick provides a dedicated 24-bit downcounter commonly used as the 1 ms RTOS time base.",
      "zhEx": "SysTick 提供专用的 24 位向下计数器，常用作 1 ms 的 RTOS 系统时基。",
      "note": "在 HAL 库叠加 FreeRTOS 时，因 RTOS 占用了 SysTick，需另选一个基本定时器（如 TIM6/TIM7）作为 HAL 延时时基。"
    },
    {
      "word": "subsecond",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "亚秒（小于 1 秒的精细计时）",
      "enEx": "The RTC_SSR register provides subsecond resolution derived directly from the synchronous prescaler counter.",
      "zhEx": "RTC_SSR 寄存器直接源自同步预分频计数器，可提供亚秒级时间分辨率。",
      "note": "读取 STM32 RTC 时间时若需毫秒精度，须按 SSR→TR→DR 顺序读取，以确保影子寄存器锁存同一时刻并解锁更新。"
    },
    {
      "word": "tamper",
      "pos": "n./v.",
      "group": "外设与时序",
      "full": "",
      "zh": "防篡改 / 侵入检测",
      "enEx": "An active event on the RTC_TAMP1 pin automatically erases all backup registers to protect sensitive keys.",
      "zhEx": "RTC_TAMP1 引脚上的有效侵入事件会自动擦除所有备份寄存器，以保护敏感密钥。",
      "note": "POS 机或加密终端常把机壳微动开关接到入侵检测引脚，一旦遭非法拆机即硬件秒清 SRAM 密钥并触发唤醒。"
    },
    {
      "word": "timestamp",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "时间戳",
      "enEx": "When a timestamp event occurs on RTC_TS, the current calendar date and time are latched into dedicated registers.",
      "zhEx": "当 RTC_TS 引脚发生时间戳事件时，当前日历日期和时间会被锁存到专用寄存器中。",
      "note": "硬件时间戳可记录外部断电、故障脉冲或以太网 PTP 报文的精确到达时刻，不受 CPU 中断延迟波动影响。"
    },
    {
      "word": "backup domain",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "备份域（VBAT 维持供电区域）",
      "enEx": "The RTC, LSE oscillator, and 4 Kbytes of backup SRAM reside in the backup domain powered by VBAT.",
      "zhEx": "RTC、LSE 振荡器以及 4 KB 备份 SRAM 均位于由 VBAT 供电的备份域内。",
      "note": "系统复位后备份域默认写保护，修改 RTC 或备份寄存器前必须先开启 PWR 时钟并置位 PWR_CR 的 DBP 位解锁。"
    },
    {
      "word": "option bytes",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "选项字节（芯片底层配置字）",
      "enEx": "Option bytes configure hardware watchdog activation, BOR threshold levels, and Flash read/write protection.",
      "zhEx": "选项字节用于配置硬件看门狗启动、掉电复位阈值以及 Flash 读写保护。",
      "note": "选项字节掉电不丢失，修改时须先写入专用解锁密钥 OPTKEYR，且严禁在无把握时将读保护设为 Level 2 导致永久锁死。"
    },
    {
      "word": "mass erase",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "整片擦除 / 全片擦除",
      "enEx": "Downgrading read-out protection from Level 1 to Level 0 triggers an automatic mass erase of the main Flash memory.",
      "zhEx": "将读保护从等级 1 降级至等级 0 时，会触发主 Flash 存储器的自动全片擦除。",
      "note": "整片擦除会把用户 Flash 全部重置为 0xFF，耗时可达数秒，产线烧录或解除锁片时需给足编程器超时时间。"
    },
    {
      "word": "sector erase",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "扇区擦除",
      "enEx": "STM32F4 Flash memory must be cleared using a sector erase operation before new data can be programmed into those addresses.",
      "zhEx": "在向 STM32F4 Flash 写入新数据之前，必须先对目标地址执行扇区擦除操作。",
      "note": "STM32F407 的 Flash 扇区大小不均匀（16 KB、64 KB、128 KB），做参数掉电存储时应挑 16 KB 小扇区以缩短擦除停顿。"
    },
    {
      "word": "word programming",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "字编程（32 位宽写入）",
      "enEx": "32-bit word programming requires VDD to stay between 2.7 V and 3.6 V with PSIZE set to x32.",
      "zhEx": "32 位字编程要求 VDD 保持在 2.7 V 至 3.6 V 之间，并将 PSIZE 配置为 x32。",
      "note": "Flash 并行编程位宽（8/16/32/64 位）受供电电压约束，电压偏低却强配 32 位字编程会引发编程校验错误或数据损坏。"
    },
    {
      "word": "read-out protection",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "读保护（防固件提取）",
      "enEx": "Enabling Level 1 read-out protection blocks JTAG and SWD debuggers from reading embedded Flash contents.",
      "zhEx": "使能等级 1 读保护后，将禁止 JTAG 和 SWD 调试器读取片内 Flash 内容。",
      "note": "量产产品常用 RDP Level 1 防止 SWD 盗刷固件，同时保留通过擦除全片来解锁返修的能力；Level 2 则是不可逆熔断。"
    },
    {
      "word": "write protection",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "写保护",
      "enEx": "Individual Flash sectors can be locked with write protection to safeguard the bootloader against accidental erasure.",
      "zhEx": "可对单个 Flash 扇区施加写保护，防止引导程序被意外擦除或篡改。",
      "note": "对 Bootloader 所在扇区开启写保护后，即便应用层指针跑飞触发 Flash 操作也不会破坏底层启动区，提高系统鲁棒性。"
    },
    {
      "word": "bootloader",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "引导加载程序",
      "enEx": "The embedded system-memory bootloader supports in-system programming via USART, CAN, or USB DFU.",
      "zhEx": "片内系统存储器中的引导加载程序支持通过 USART、CAN 或 USB DFU 进行在系统编程。",
      "note": "拉高 BOOT0 引脚复位即可进入 ST 出厂 ROM Bootloader；自研 IAP Bootloader 跳转前需关闭所有外设中断并重设 MSP。"
    },
    {
      "word": "remap",
      "pos": "v./n.",
      "group": "外设与时序",
      "full": "",
      "zh": "重映射（地址或引脚映射切换）",
      "enEx": "SYSCFG_MEMRMP allows software to remap Main Flash, System Memory, or embedded SRAM to address 0x00000000.",
      "zhEx": "SYSCFG_MEMRMP 允许软件将主 Flash、系统存储器或片内 SRAM 重映射到地址 0x00000000。",
      "note": "内存重映射决定 0 地址起始向量表所在介质；在无 VTOR 的 Cortex-M0 芯片做 IAP 时，常需把 App 向量表拷至 SRAM 并重映射。"
    },
    {
      "word": "bit-banding",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "位带操作（单比特原子别名映射）",
      "enEx": "Cortex-M4 bit-banding maps each individual bit in SRAM and peripheral regions to a dedicated 32-bit alias word.",
      "zhEx": "Cortex-M4 位带机制将 SRAM 和外设区中的每一个独立比特映射到专用的 32 位别名字。",
      "note": "读写位带别名地址由总线硬件完成原子级单比特修改，无需关中断就能防止读-改-写竞争，常用于高效翻转 GPIO 或清标志。"
    },
    {
      "word": "simplex",
      "pos": "adj./n.",
      "group": "外设与时序",
      "full": "",
      "zh": "单工（单向通信）",
      "enEx": "The SPI peripheral can operate in simplex transmit-only mode when driving an LCD controller that returns no data.",
      "zhEx": "驱动无需回传数据的 LCD 控制器时，SPI 外设可工作在仅发送的单工模式下。",
      "note": "单工模式下未使用的 MISO 引脚可释放回普通 GPIO，但开启 SPI 仅接收模式时需注意关闭模块时序以防多余时钟脉冲。"
    },
    {
      "word": "half-duplex",
      "pos": "adj./n.",
      "group": "外设与时序",
      "full": "",
      "zh": "半双工（分时双向通信）",
      "enEx": "Single-wire half-duplex USART communication shares the TX pin for both transmission and reception.",
      "zhEx": "单线半双工 USART 通信共用 TX 引脚进行分时发送和接收。",
      "note": "RS-485 和单线串口均属半双工，固件必须在确认最后一个字节 TC 发送完成（而非仅 TXE 空）后再切换收发方向。"
    },
    {
      "word": "full-duplex",
      "pos": "adj./n.",
      "group": "外设与时序",
      "full": "",
      "zh": "全双工（同时收发）",
      "enEx": "Standard four-wire SPI provides full-duplex synchronous transfers by shifting data out on MOSI and in on MISO simultaneously.",
      "zhEx": "标准四线 SPI 通过在 MOSI 移出数据的同时从 MISO 移入数据，实现全双工同步传输。",
      "note": "SPI 全双工本质上是主从移位寄存器首尾相接，即便只想读从机数据，主机也必须写入哑字节（Dummy Byte）来产生时钟。"
    },
    {
      "word": "asynchronous",
      "pos": "adj.",
      "group": "外设与时序",
      "full": "",
      "zh": "异步的（无共享时钟线）",
      "enEx": "Asynchronous serial communication relies on agreed baud rates and start/stop framing rather than a shared clock line.",
      "zhEx": "异步串行通信不依赖共享时钟线，而是依靠双方约定的波特率以及起始/停止位帧格式同步。",
      "note": "异步 UART 双方时钟累计误差一般不能超过 ±2%~3%，否则一帧末尾采样点漂移出数据位窗口，导致帧错误或乱码。"
    },
    {
      "word": "synchronous",
      "pos": "adj.",
      "group": "外设与时序",
      "full": "",
      "zh": "同步的（由共享时钟节拍驱动）",
      "enEx": "Synchronous transfers on SPI and I2C use a dedicated clock signal to align data sampling between master and slave.",
      "zhEx": "SPI 和 I2C 上的同步传输利用专用时钟信号来对齐主从设备之间的数据采样。",
      "note": "因自带时钟节拍，同步总线对双方主频精度要求极低且速率可达数十 MHz，但布线时须关注时钟与数据线的等长与串扰。"
    },
    {
      "word": "multimaster",
      "pos": "adj./n.",
      "group": "外设与时序",
      "full": "",
      "zh": "多主机的（总线支持多主控竞争）",
      "enEx": "The I2C interface supports multimaster operation with hardware bus busy detection and arbitration loss interrupts.",
      "zhEx": "I2C 接口支持多主机工作模式，具备硬件总线忙检测和仲裁丢失中断功能。",
      "note": "多主机 I2C 系统中若某主控触发 ARLO 仲裁丢失，硬件会自动切回从机并释放 SDA，固件需清除标志后退避重试。"
    },
    {
      "word": "dual addressing",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "双地址模式（单从机响应两个地址）",
      "enEx": "In I2C dual addressing mode, the slave acknowledges transactions matching either OAR1 or OAR2.",
      "zhEx": "在 I2C 双地址模式下，从机对匹配 OAR1 或 OAR2 的总线寻址均会回复应答。",
      "note": "需要单个 MCU 同时模拟两颗不同 I2C 从器件（如主通道与广播/配置通道）时，可开启 ENDUAL 并靠 DUALF 区分命中地址。"
    },
    {
      "word": "clock stretching",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "时钟延展（从机拉低 SCL 暂停总线）",
      "enEx": "An I2C slave holds SCL low during clock stretching to pause the master until its internal buffer is ready.",
      "zhEx": "I2C 从机在时钟延展期间拉低 SCL 线，以暂停主机传输，直到其内部缓冲区就绪。",
      "note": "用 GPIO 软件模拟 I2C 主机时若未在释放 SCL 后回读高电平状态，遇到支持时钟延展的传感器会直接错位读出全 0xFF。"
    },
    {
      "word": "hardware flow control",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "硬件流控（RTS/CTS 握手防溢出）",
      "enEx": "RTS and CTS hardware flow control pauses USART transmission whenever the receiver buffer approaches full.",
      "zhEx": "RTS 和 CTS 硬件流控在接收缓冲区接近满载时自动暂停 USART 发送。",
      "note": "对接高速蓝牙、Wi-Fi 模组（如 1~3 Mbps 串口）时强烈建议接上 RTS/CTS，从物理层杜绝来不及收数引发的 ORE 溢出。"
    },
    {
      "word": "parity",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "奇偶校验",
      "enEx": "When even or odd parity is enabled, the USART appends a parity bit and checks incoming frames for single-bit errors.",
      "zhEx": "使能偶校验或奇校验后，USART 会在帧中附加校验位，并检测接收帧是否存在单比特错误。",
      "note": "STM32 开启奇偶校验时校验位计入数据位宽：常用 8 位数据加 1 位校验必须把字长设为 9 位，否则最高位数据会被吞掉。"
    },
    {
      "word": "framing error",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "帧错误（停止位电平异常）",
      "enEx": "A framing error flag is asserted when the expected stop bit is not detected as high at the end of a UART frame.",
      "zhEx": "当 UART 数据帧末尾未在预期位置检测到高电平停止位时，帧错误标志会被置位。",
      "note": "串口频繁报 FE 帧错误通常是收发波特率不匹配、线缆干扰或总线短时拉低（Break 信号）所致，需按顺序读 SR 和 DR 清除。"
    },
    {
      "word": "overrun",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "上溢 / 过载溢出（旧数据未读被覆盖）",
      "enEx": "An overrun error occurs if a new byte arrives in the shift register before the previous byte is read from USART_DR.",
      "zhEx": "若前一个字节尚未从 USART_DR 读走而移位寄存器又收到新字节，则会发生过载溢出错误。",
      "note": "STM32 串口一旦置位 ORE 标志会持续触发接收中断甚至卡死接收流程，高波特率场合应改用 DMA 并务必在中断里处理 ORE。"
    },
    {
      "word": "underrun",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "下溢 / 欠载（发送端无新数据可读）",
      "enEx": "An I2S or DAC underrun flag indicates that a new trigger arrived before software or DMA supplied the next sample.",
      "zhEx": "I2S 或 DAC 下溢标志表明在下一次触发到达前，软件或 DMA 未能及时提供新的采样数据。",
      "note": "音频播放出现爆音或屏显画面闪条纹，多半是中断关太久或总线被高优先级外设占满导致 DMA 喂数不及触发了 UDR 下溢。"
    },
    {
      "word": "start bit / stop bit",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "起始位 / 停止位",
      "enEx": "Each asynchronous UART character begins with one low start bit and terminates with one or two high stop bits.",
      "zhEx": "每个异步 UART 字符均以 1 位低电平起始位开头，并以 1 位或 2 位高电平停止位结束。",
      "note": "空闲总线保持高电平，下降沿起始位触发接收端重新对齐位采样时钟；用示波器手解串口字节时从起始位后按低位先出读数。"
    },
    {
      "word": "baud rate",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "波特率（每秒符号速率）",
      "enEx": "The fractional baud rate generator in USART_BRR achieves accurate standard baud rates up to 10.5 Mbit/s.",
      "zhEx": "USART_BRR 中的小数波特率发生器可精确生成高达 10.5 Mbit/s 的标准波特率。",
      "note": "示波器测得最窄单比特脉宽的倒数即为实际波特率，如 115200 bps 对应单比特约 8.68 µs，可用来快速核验时钟树配错。"
    },
    {
      "word": "transceiver",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "收发器（物理层电平转换芯片）",
      "enEx": "The CAN controller connects to the twisted-pair bus through an external differential CAN transceiver.",
      "zhEx": "CAN 控制器需通过外部差分 CAN 收发器连接到双绞线总线上。",
      "note": "MCU 内部的 CAN、USB HS 或以太网 MAC 往往只输出逻辑电平，必须配外部收发器（如 TJA1050、LAN8720）才能驱动总线。"
    },
    {
      "word": "endpoint",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "端点（USB 逻辑通信通道）",
      "enEx": "The USB OTG FS device controller supports control endpoint 0 plus three bidirectional IN/OUT endpoints.",
      "zhEx": "USB OTG FS 设备控制器支持控制端点 0 以及三个双向 IN/OUT 端点。",
      "note": "端点是 USB 通信的最小寻址目标，IN/OUT 方向始终以主机视角定义；调试 USB 丢包时需核对各端点 FIFO 分配总和是否超限。"
    },
    {
      "word": "enumeration",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "枚举（USB 设备识别与配置过程）",
      "enEx": "During USB enumeration, the host resets the bus, assigns a unique address, and reads the device descriptors.",
      "zhEx": "在 USB 枚举过程中，主机复位总线、分配唯一地址并读取设备描述符。",
      "note": "电脑弹出「无法识别的 USB 设备」通常卡在枚举阶段，应排查 48 MHz USB 时钟精度、D+ 上拉电阻及描述符长度字段。"
    },
    {
      "word": "suspend / resume",
      "pos": "v./n.",
      "group": "外设与时序",
      "full": "",
      "zh": "挂起 / 恢复（低功耗休眠与唤醒）",
      "enEx": "After 3 ms of continuous bus idle, the USB device enters suspend state and exits upon receiving a resume signal.",
      "zhEx": "总线连续空闲 3 ms 后，USB 设备进入挂起状态，收到恢复信号后退出挂起。",
      "note": "通过 USB 认证的设备挂起时电流须降至 2.5 mA 以下，固件应在挂起中断中关闭外设时钟，并可利用远程唤醒主动恢复主机。"
    },
    {
      "word": "host negotiation",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "主机协商（USB OTG 主从角色互换）",
      "enEx": "The USB OTG core implements Host Negotiation Protocol (HNP) to swap host and peripheral roles dynamically.",
      "zhEx": "USB OTG 内核实现了主机协商协议（HNP），可在不拔插线缆的情况下动态互换主机与外设角色。",
      "note": "在支持双角色（DRD）的 OTG 设备中，HNP 允许原本作为从机的 B 设备临时接管总线成为主机，无需反插 OTG 转接线。"
    },
    {
      "word": "session request",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "会话请求（USB OTG 唤醒供电协议）",
      "enEx": "Using Session Request Protocol (SRP), a B-device pulses D+ or VBUS to ask the A-device to turn on VBUS power.",
      "zhEx": "借助会话请求协议（SRP），B 设备通过脉冲激励 D+ 或 VBUS 请求 A 设备开启 VBUS 供电。",
      "note": "电池供电的 OTG 主机平时可关闭 VBUS 省电，待外设发出 SRP 脉冲后再重新打开 5 V 升压供电并启动通信会话。"
    },
    {
      "word": "progressive (video)",
      "pos": "adj.",
      "group": "外设与时序",
      "full": "",
      "zh": "逐行扫描的（视频格式）",
      "enEx": "The DCMI camera interface captures progressive video frames synchronized by HSYNC, VSYNC, and PIXCLK.",
      "zhEx": "DCMI 摄像头接口在 HSYNC、VSYNC 和 PIXCLK 同步下采集逐行扫描视频帧。",
      "note": "现代 CMOS 图像传感器（如 OV2640、OV5640）均采用逐行输出，配置 DCMI 时需确保像素时钟与行场极性和传感器一致。"
    },
    {
      "word": "monochrome",
      "pos": "adj./n.",
      "group": "外设与时序",
      "full": "",
      "zh": "单色的 / 灰度的",
      "enEx": "The DCMI supports 8-bit monochrome image capture directly into SRAM via DMA for machine vision.",
      "zhEx": "DCMI 支持通过 DMA 将 8 位单色灰度图像直接采集至 SRAM，用于机器视觉处理。",
      "note": "工业扫码和巡线识别常把摄像头设为灰度或仅提取 YUV 中的 Y 亮度分量，可把帧缓冲内存占用和带宽消耗直接减半。"
    },
    {
      "word": "snapshot",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "快照（单帧抓拍模式）",
      "enEx": "In snapshot mode, the DCMI captures a single complete frame and automatically disables capture until re-enabled.",
      "zhEx": "在快照模式下，DCMI 采集完整一帧后会自动关闭捕获，直到软件再次使能。",
      "note": "内存紧张或只需按需拍照上传时启用 DCMI 快照模式，可避免连续视频流覆盖正在编码压缩的帧缓冲区。"
    },
    {
      "word": "crop",
      "pos": "v./n.",
      "group": "外设与时序",
      "full": "",
      "zh": "裁剪（硬件窗口截取）",
      "enEx": "The DCMI crop feature selects a rectangular sub-window from the incoming camera frame to reduce memory usage.",
      "zhEx": "DCMI 硬件裁剪功能可从输入摄像头帧中截取矩形子窗口，以减少存储器占用。",
      "note": "配置 DCMI_CWSTRT 和 DCMI_CWSIZE 即可在硬件层丢弃多余像素，只把感兴趣区域（ROI）送入 DMA，省去 CPU 搬运开销。"
    },
    {
      "word": "polarity",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "极性（有效电平或空闲电平方向）",
      "enEx": "The SPI clock polarity bit CPOL defines whether SCK idles low or high when no data transfer is active.",
      "zhEx": "SPI 时钟极性位 CPOL 决定了无数据传输时 SCK 引脚空闲状态为低电平还是高电平。",
      "note": "PWM 输出极性、捕获边沿极性、DCMI 同步极性及 SPI 的 CPOL 若配置反了，示波器波形会整体倒置或数据错位一拍。"
    },
    {
      "word": "phase",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "相位（采样沿相对首个时钟沿位置）",
      "enEx": "The CPHA bit selects the clock phase, determining whether data is captured on the first or second SCK transition.",
      "zhEx": "CPHA 位用于选择时钟相位，决定数据在 SCK 的第一个还是第二个跳变沿被捕获。",
      "note": "SPI 的 CPOL 与 CPHA 组合成 Mode 0~3 四种时序，调新外设（如 Flash 或 IMU）时务必先照芯片时序图核对这两个位。"
    },
    {
      "word": "chip select",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "片选（器件选通信号 CS/NSS）",
      "enEx": "Asserting the active-low chip select pin enables the target SPI slave and frames the start of a command sequence.",
      "zhEx": "拉低低有效的片选引脚即可选中目标 SPI 从机，并界定一条命令序列的起始边界。",
      "note": "多从机共享 SPI 总线时通常用普通 GPIO 软件控制各片选，确保传输最后一字节 BSY 标志清零后再拉高 CS，防截断末尾位。"
    },
    {
      "word": "bus turnaround",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "总线周转（读写切换间隔周期）",
      "enEx": "The BUSTURN parameter inserts idle HCLK cycles between consecutive FSMC read and write accesses to avoid bus contention.",
      "zhEx": "BUSTURN 参数在连续的 FSMC 读写访问之间插入空闲 HCLK 周期，以避免总线竞争。",
      "note": "高速读完外部 SRAM 或 LCD 立即切写时，若器件三态释放较慢，须调大 FSMC 的 BusTurnAroundDuration 防止数据线短暂短路。"
    },
    {
      "word": "latency",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "延迟 / 潜伏期（事件触发到响应耗时）",
      "enEx": "Cortex-M4 guarantees a deterministic 12-cycle interrupt latency from IRQ assertion to the first ISR instruction.",
      "zhEx": "Cortex-M4 可保证从 IRQ 有效到执行第一条 ISR 指令之间具有确定的 12 周期中断延迟。",
      "note": "实时控制最关注最坏情况延迟（而非平均吞吐），长临界区关中断或高等待周期总线访问都会显著拉大中断响应延迟。"
    },
    {
      "word": "throughput",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "吞吐量（单位时间有效数据传输量）",
      "enEx": "Using 4-bit SDIO mode with DMA achieves sustained file-write throughput far above single-bit SPI mode.",
      "zhEx": "配合 DMA 使用 4 位 SDIO 模式可实现远高于单线 SPI 模式的持续文件写入吞吐量。",
      "note": "协议开销、中断频繁度和卡擦写等待都会拉低实际吞吐量，测试时应统计大块连续读写净速率而非仅看标称时钟频率。"
    },
    {
      "word": "bandwidth",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "带宽（总线最大传输能力或信号频宽）",
      "enEx": "Driving an RGB TFT display from external SRAM consumes significant AHB bus bandwidth.",
      "zhEx": "从外部 SRAM 刷新驱动 RGB TFT 显示屏会占用可观的 AHB 总线带宽。",
      "note": "数字域中带宽指总线理论峰值速率（位宽乘频率），模拟与示波器领域则指 3 dB 频宽——测高频 SPI 时钟需选带宽足够高的探头。"
    },
    {
      "word": "setup time",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "建立时间（采样沿前数据必须稳定的时长）",
      "enEx": "Data on FSMC_D[15:0] must meet the minimum data setup time tsu before the rising edge of NOE.",
      "zhEx": "FSMC_D[15:0] 上的数据必须在 NOE 上升沿到来前满足最小数据建立时间 tsu。",
      "note": "建立时间不足会导致接收端锁存到亚稳态或旧值，在驱动慢速 LCD 或外扩 SRAM 时可通过增大 DATAST 寄存器值来放宽建立时间。"
    },
    {
      "word": "hold time",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "保持时间（采样沿后数据必须维持的时长）",
      "enEx": "The SPI slave requires a minimum hold time th of 5 ns after the sampling clock edge.",
      "zhEx": "SPI 从机要求在采样时钟沿之后数据至少保持 5 ns 的保持时间 th。",
      "note": "若示波器测得数据在采样沿刚过就立刻翻转且低于手册 th 下限，常需调整时钟相位、降低 IO 压摆率或检查走线偏斜。"
    },
    {
      "word": "access time",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "存取时间 / 访问时间",
      "enEx": "The external asynchronous SRAM specifies a maximum read access time tAA of 55 ns from address valid to data valid.",
      "zhEx": "外部异步 SRAM 标称从地址有效到数据有效的最大读存取时间 tAA 为 55 ns。",
      "note": "配置 FSMC 地址建立与数据建立周期之和时，必须大于外部存储芯片标称的最大存取时间再留出 PCB 延迟余量，否则读数出错。"
    },
    {
      "word": "propagation delay",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "传播延迟（信号经门电路或线缆的延时）",
      "enEx": "Excessive transceiver propagation delay limits the maximum cable length and bit rate on a CAN bus.",
      "zhEx": "过大的收发器传播延迟会限制 CAN 总线的最大通信距离与最高比特率。",
      "note": "高速 SPI 跨光耦或隔离芯片时，往返传播延迟可能超过半个时钟周期，造成主机采不到从机回传位，此时必须降低 SCK 频率。"
    },
    {
      "word": "alternate function",
      "pos": "n.",
      "group": "外设与时序",
      "full": "",
      "zh": "复用功能（引脚路由至片内外设）",
      "enEx": "Each GPIO pin can be mapped to up to 16 peripheral signals via the alternate function registers GPIOx_AFRL and AFRH.",
      "zhEx": "每个 GPIO 引脚均可通过复用功能寄存器 GPIOx_AFRL 和 AFRH 映射到多达 16 种外设信号。",
      "note": "STM32F4 启用串口、SPI 或定时器引脚时，除将 MODER 设为复用外，还必须对照 Datasheet 引脚表配置正确的 AF0~AF15 编号。"
    },
    {
      "word": "wakeup",
      "pos": "n./adj.",
      "group": "外设与时序",
      "full": "",
      "zh": "唤醒（退出低功耗休眠）",
      "enEx": "A rising edge on the PA0 WKUP pin or an RTC alarm event triggers wakeup from Standby mode.",
      "zhEx": "PA0 WKUP 引脚上的上升沿或 RTC 闹钟事件可触发芯片从待机模式唤醒。",
      "note": "进入待机模式前需先清除 WUF 唤醒标志，否则芯片会立即误唤醒；Stop 模式支持任意 EXTI 唤醒，而 Standby 仅限特定唤醒源。"
    },
    {
      "word": "characterization",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "特性表征（抽样实测，非量产全检）",
      "enEx": "Based on characterization results, not tested in production.",
      "zhEx": "数据基于样片表征测试结果得出，未在量产环节逐片测试。",
      "note": "STM32/TI 数据手册表格脚注第一高频句，表示指标源于工程阶段抽样摸底，高可靠选型留余量时需比量产全检指标更谨慎。"
    },
    {
      "word": "nominal",
      "pos": "adj.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "标称的，额定的",
      "enEx": "The internal RC oscillator operates at a nominal frequency of 16 MHz.",
      "zhEx": "内部 RC 振荡器工作在 16 MHz 的标称频率下。",
      "note": "代表理想典型值（Typ），不代表每片芯片都精确等于该值；做串口波特率或电源预算时必须结合 Min/Max 误差范围核算。"
    },
    {
      "word": "degraded",
      "pos": "adj.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "性能降级的，退化的",
      "enEx": "Operating beyond recommended conditions may result in degraded ADC accuracy.",
      "zhEx": "超出推荐工作条件运行可能导致 ADC 精度退化。",
      "note": "芯片在超温、低压或强干扰下虽不至于烧毁，但噪声、线性度或寿命会变差，看到此词说明已逼近安全工作区边界。"
    },
    {
      "word": "relaxed",
      "pos": "adj.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "放宽的，宽松的",
      "enEx": "Timing constraints are relaxed when operating the SPI bus below 10 MHz.",
      "zhEx": "当 SPI 总线工作在 10 MHz 以下时，时序约束条件会相应放宽。",
      "note": "手册中常指降低频率或降速后建立/保持时间、布线等长等要求变宽，也常见于原子操作的 relaxed 内存序（不强约束重排）。"
    },
    {
      "word": "respected",
      "pos": "v.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "必须遵守的，严格满足的",
      "enEx": "The power-up sequence must be respected to avoid latch-up.",
      "zhEx": "必须严格遵守上电时序，以避免发生闩锁效应。",
      "note": "数据手册里绝非“受尊敬”，而是“硬性遵守”！常见于上电时序、最小复位脉宽和寄存器写入顺序等红线条款。"
    },
    {
      "word": "prohibited",
      "pos": "adj.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "禁止的，严禁的",
      "enEx": "Concurrent write access to the Flash array during erase is strictly prohibited.",
      "zhEx": "严禁在擦除期间对 Flash 存储阵列进行并发写访问。",
      "note": "比 not recommended 语气重得多，违反往往导致硬件故障、总线死锁或触发 HardFault，写底层驱动必须加锁规避。"
    },
    {
      "word": "disregarded",
      "pos": "v.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "被忽略，无效（硬件不理会）",
      "enEx": "Writes to this register while the DMA channel is enabled are disregarded.",
      "zhEx": "在 DMA 通道使能期间对该寄存器的写操作将被硬件忽略。",
      "note": "外设常见坑点：寄存器看似写入成功却没生效，往往是因为外设处于运行态，必须先清零 EN 位再重新配置。"
    },
    {
      "word": "inadvertently",
      "pos": "adv.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "无意中，误操作地",
      "enEx": "A write-key sequence prevents the watchdog from being inadvertently disabled.",
      "zhEx": "写入密钥序列可防止看门狗被程序跑飞时无意中关闭。",
      "note": "手册解释安全锁机制（如 Flash 解锁码、RTC 写保护、看门狗喂狗密钥）时的高频词，提醒开发者注意防误写设计。"
    },
    {
      "word": "explicitly",
      "pos": "adv.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "显式地，明确地",
      "enEx": "The interrupt flag must be explicitly cleared by software before exiting the ISR.",
      "zhEx": "中断标志位必须在退出中断服务函数前由软件显式清零。",
      "note": "看到该词意味着硬件不会自动帮你完成，必须手写代码执行清标志、开时钟或初始化，否则会反复进入中断卡死系统。"
    },
    {
      "word": "implicitly",
      "pos": "adv.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "隐式地，自动隐含地",
      "enEx": "Reading the data register implicitly clears the RXNE status flag.",
      "zhEx": "读取数据寄存器会隐式清除 RXNE 接收非空状态标志。",
      "note": "与 explicitly 相对，表示某步操作会附带触发隐藏副作用；调试器里直接查看数据寄存器也可能把标志位偷偷清掉。"
    },
    {
      "word": "respectively",
      "pos": "adv.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "分别地，依次对应地",
      "enEx": "Pins PA9 and PA10 correspond to USART1_TX and USART1_RX, respectively.",
      "zhEx": "引脚 PA9 和 PA10 分别对应 USART1_TX 和 USART1_RX。",
      "note": "手册中并列描述多个引脚、寄存器位或电压轨时极高频，阅读时必须严格按前后顺序一一配对，切忌张冠李戴。"
    },
    {
      "word": "independently",
      "pos": "adv.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "独立地，互不干扰地",
      "enEx": "Each PWM channel can be independently configured for polarity and duty cycle.",
      "zhEx": "每个 PWM 通道均可独立配置极性和占空比。",
      "note": "用于区分外设资源是“按通道独立控制”还是“同一定时器全局共享”（如多通道共享同一 ARR 周期但占空比独立）。"
    },
    {
      "word": "sequentially",
      "pos": "adv.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "按顺序地，依次地",
      "enEx": "The ADC scans all selected channels sequentially in scan mode.",
      "zhEx": "在扫描模式下，ADC 会按顺序依次采样所有选中的通道。",
      "note": "说明硬件按固定次序逐个执行，并非同步并行；多通道采样或 DMA 搬运时要据此对齐数组下标并考虑通道间时间差。"
    },
    {
      "word": "compliant",
      "pos": "adj.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "符合标准的，兼容的",
      "enEx": "The transceiver is fully compliant with the ISO 11898-2 CAN standard.",
      "zhEx": "该收发器完全符合 ISO 11898-2 CAN 总线标准。",
      "note": "芯片选型核对协议与环保认证的必看词，如 USB 2.0 compliant、RoHS compliant、AEC-Q100 compliant（车规认证）。"
    },
    {
      "word": "conform to",
      "pos": "phr.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "遵循，符合（规范/时序）",
      "enEx": "All external clock signals must conform to the rise-time limits in Table 12.",
      "zhEx": "所有外部时钟信号必须符合表 12 中的上升时间限制。",
      "note": "与 compliant 同义但更偏动词表达，常用于约束硬件电路电平、PCB 布局规范以及通信帧格式必须满足某项标准。"
    },
    {
      "word": "in conjunction with",
      "pos": "phr.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "与……配合使用，结合……",
      "enEx": "Use this datasheet in conjunction with the STM32F4 Reference Manual (RM0090).",
      "zhEx": "请将本数据手册与 STM32F4 参考手册（RM0090）配合使用。",
      "note": "手册首页最常见提示：Datasheet 只看引脚与电气参数，寄存器细节得结合 Reference Manual 和 Errata 一起查。"
    },
    {
      "word": "in accordance with",
      "pos": "phr.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "依照，按照（规范/公式）",
      "enEx": "The CRC polynomial is calculated in accordance with IEEE 802.3.",
      "zhEx": "CRC 多项式按照 IEEE 802.3 标准进行计算。",
      "note": "正式规范用语，指向某国际标准、协议文档或安全规范；对接第三方设备通信校验不通时，务必核对该依据标准。"
    },
    {
      "word": "unless otherwise specified",
      "pos": "phr.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "除非另有说明",
      "enEx": "TA = 25 °C, VDD = 3.3 V, unless otherwise specified.",
      "zhEx": "除非另有说明，测试条件均为环境温度 25 °C、供电电压 3.3 V。",
      "note": "电气特性表表头高频免责前提！若你的产品工作在 85 °C 或 1.8 V，表内参数可能不再直接适用，需查降额曲线。"
    },
    {
      "word": "guaranteed by design",
      "pos": "phr.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "由电路设计保证（未量产实测）",
      "enEx": "Guaranteed by design, not tested in production.",
      "zhEx": "由芯片设计保证，未在生产测试中逐片检验。",
      "note": "芯片手册脚注三大常见声明之一，意味着参数靠仿真与电路架构推算成立，量产 ATE 测试机台并未实际测量该项。"
    },
    {
      "word": "derived from",
      "pos": "phr.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "由……派生/分频/推导而来",
      "enEx": "The SysTick clock is derived from the AHB clock divided by 8.",
      "zhEx": "SysTick 系统节拍时钟由 AHB 时钟 8 分频派生而来。",
      "note": "阅读时钟树（Clock Tree）和电源域图的核心短语，能帮你快速溯源某外设时钟或基准电压究竟依赖哪一路上游源。"
    },
    {
      "word": "referred to as",
      "pos": "phr.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "被称为，简称为",
      "enEx": "The low-power retention RAM is hereafter referred to as Backup SRAM.",
      "zhEx": "低功耗保持型 RAM 在下文中简称为备份 SRAM。",
      "note": "手册正文界定专有名词缩写或别名时的固定句式，看懂它就能把后文满屏的简称和前文概念准确对应起来。"
    },
    {
      "word": "subject to",
      "pos": "phr.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "受限于；可能随时变动",
      "enEx": "Specifications in this preliminary document are subject to change without notice.",
      "zhEx": "本初版文档中的规格参数如有变更，恕不另行通知。",
      "note": "一是指标受某条件制约（subject to thermal limits），二是文档免责声明表示新料号参数仍可能修订，量产前要复核。"
    },
    {
      "word": "prior to",
      "pos": "phr.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "在……之前",
      "enEx": "Ensure the PLL is disabled prior to modifying the multiplier register.",
      "zhEx": "修改倍频寄存器之前，请确保已关闭锁相环（PLL）。",
      "note": "比 before 更正式，是芯片初始化步骤里的硬性前置条件；漏掉 prior to 的动作常直接导致锁相环失锁或总线挂死。"
    },
    {
      "word": "subsequent",
      "pos": "adj.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "随后的，后续的",
      "enEx": "Any subsequent write to the lock bit has no effect until the next reset.",
      "zhEx": "在下次复位之前，对锁定寄存器的任何后续写操作均无效。",
      "note": "常用于描述一次性锁定寄存器、状态机跳转或首次校准后的后续周期行为，帮助理清多次操作之间的先后状态差异。"
    },
    {
      "word": "applicable",
      "pos": "adj.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "适用的，有效的",
      "enEx": "This erratum is applicable only to silicon revision A and B.",
      "zhEx": "该勘误项仅适用于 A 版和 B 版芯片硅片版本。",
      "note": "看勘误表或同系列多型号共用手册时必看（常缩写为 N/A 表示不适用），用于确认某功能或 Bug 是否影响手里这颗料。"
    },
    {
      "word": "mandatory",
      "pos": "adj.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "强制的，必须的",
      "enEx": "A 100 nF decoupling capacitor on each VDD pin is mandatory.",
      "zhEx": "每个 VDD 电源引脚都必须放置一颗 100 nF 去耦电容。",
      "note": "硬件画板和软件驱动的刚性底线，不可为了省 BOM 成本或图省事而省略，否则量产良率和 EMC 抗扰度必然出问题。"
    },
    {
      "word": "optional",
      "pos": "adj.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "可选的，非必需的",
      "enEx": "An external 32.768 kHz crystal is optional when using the internal LSI clock.",
      "zhEx": "使用内部 LSI 时钟时，外部 32.768 kHz 晶振为可选配置。",
      "note": "与 mandatory 相对，代表可按项目精度和成本按需取舍；原理图上标注 DNP/NC 的外围电路通常对应此类可选功能。"
    },
    {
      "word": "preliminary",
      "pos": "adj.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "初步的，预览版的（未定稿）",
      "enEx": "PRELIMINARY DATA: This datasheet contains target specifications for a new product.",
      "zhEx": "初步数据：本数据手册仅包含新品的目标规格指标。",
      "note": "手册页眉出现该水印说明芯片刚发布或尚在工程样片期，功耗、极限值甚至引脚定义都可能改动，导入量产需谨慎。"
    },
    {
      "word": "obsolete",
      "pos": "adj.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "已停产的，淘汰的",
      "enEx": "Product status: Obsolete (EOL) — not recommended for new designs.",
      "zhEx": "产品状态：已停产（生命周期结束）——不建议用于新设计。",
      "note": "硬件选型避坑第一关键词！遇到 NRND（不推荐新设计）或 Obsolete 必须立刻换替代料，否则后期面临断供炒货。"
    },
    {
      "word": "deprecated",
      "pos": "adj.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "已弃用的（不推荐，未来移除）",
      "enEx": "warning: 'gpio_request' is deprecated; use the gpiod descriptor API instead.",
      "zhEx": "警告：'gpio_request' 接口已弃用，请改用 gpiod 描述符 API。",
      "note": "在 Linux 内核、SDK 库和编译器告警中极常见：当前版本还能编译通过，但新版随时可能删除，新代码应切换到替代接口。"
    },
    {
      "word": "superseded",
      "pos": "adj.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "被取代的，已被新版替代的",
      "enEx": "This application note has been superseded by AN5361.",
      "zhEx": "本应用笔记已被新版文档 AN5361 取代。",
      "note": "在原厂官网下载手册、勘误表或选型替换指南时常见，提示你手里这份文档或旧料号已有官方继任者，应查最新编号。"
    },
    {
      "word": "errata",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "勘误表（芯片硬件缺陷说明）",
      "enEx": "Refer to the device errata sheet for known I2C clock-stretching limitations.",
      "zhEx": "有关已知的 I2C 时钟延展限制，请参阅器件勘误表。",
      "note": "嵌入式老手查诡异 Bug 的终极法宝！当代码完全照手册写却跑不通（如 I2C 死锁、ADC 跳码），第一时间去查 Errata。"
    },
    {
      "word": "workaround",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "变通方案，临时规避措施",
      "enEx": "Workaround: Insert a dummy read after disabling the peripheral clock.",
      "zhEx": "规避方案：关闭外设时钟后插入一次空读操作。",
      "note": "紧跟在 Errata 问题描述后的救命章节，原厂会在新硅片流片修复前，给出软件补丁或外围电路绕过硬件 Bug 的标准办法。"
    },
    {
      "word": "footnote",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "脚注，表底小字注释",
      "enEx": "See footnote (2) for thermal resistance under 4-layer JEDEC PCB conditions.",
      "zhEx": "关于 4 层 JEDEC PCB 条件下的热阻参数，请参见脚注（2）。",
      "note": "数据手册最容易踩坑的地方往往藏在表格下方 6 号小字的脚注里，比如“仅部分引脚支持 5V 耐压”或“仅抽样测试”。"
    },
    {
      "word": "legend",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "图例，符号说明表",
      "enEx": "Table 4 provides the legend for pin type and I/O structure abbreviations.",
      "zhEx": "表 4 给出了引脚类型和 I/O 结构缩写的符号说明。",
      "note": "看懂引脚表中 FT、TTa、OD、r/w、rc_w1 等神秘代码的关键入口，不要靠猜，直接翻对应表格前面的 Legend。"
    },
    {
      "word": "schematic",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "原理图",
      "enEx": "Check the reference schematic for recommended crystal load capacitors.",
      "zhEx": "请查阅参考原理图以获取推荐的晶振负载电容值。",
      "note": "硬件和嵌入式软件沟通的共同语言；写驱动配置 GPIO 上下拉、复用功能和电源使能前，必须先对照原理图核对网络标号。"
    },
    {
      "word": "block diagram",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "系统框图，功能模块图",
      "enEx": "Figure 1 shows the top-level functional block diagram of the microcontroller.",
      "zhEx": "图 1 展示了该微控制器的顶层功能框图。",
      "note": "拿到一颗新芯片最先该看的一页图！一眼就能看清内核、总线矩阵（AHB/APB）、DMA 通道、存储与外设的互联关系。"
    },
    {
      "word": "pinout / ballout",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "引脚排列图 / BGA 焊球排列图",
      "enEx": "Verify the LQFP64 pinout and UFBGA100 ballout before creating the PCB footprint.",
      "zhEx": "制作 PCB 封装前，请核对 LQFP64 引脚图和 UFBGA100 焊球图。",
      "note": "QFP/QFN 称 pinout，BGA 底部焊球矩阵称 ballout；画封装时务必分清手册标注的是俯视图（Top View）还是仰视图。"
    },
    {
      "word": "ordering information",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "订购信息（料号命名规则）",
      "enEx": "Consult the ordering information section to decode package and temperature grade suffixes.",
      "zhEx": "请查阅订购信息章节，解码封装和温度等级后缀含义。",
      "note": "通常位于数据手册最后几页，用来拆解完整型号后缀（如 Flash 容量、封装、-40~125 °C 工业/车规温级及包装方式）。"
    },
    {
      "word": "tape and reel",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "编带卷盘包装（SMT 贴片用）",
      "enEx": "Suffix 'TR' indicates tape and reel packaging suitable for automated SMT assembly.",
      "zhEx": "后缀 'TR' 表示适用于自动化 SMT 贴片的编带卷盘包装。",
      "note": "BOM 采购买料常见术语（常简称 T&R），区别于管装（Tube）和托盘（Tray）；批量机器贴片必须选编带或托盘。"
    },
    {
      "word": "prequalification",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "预认证，资格预审测试",
      "enEx": "The RF module has passed FCC prequalification testing with the reference antenna.",
      "zhEx": "该射频模块已搭配参考天线通过 FCC 预认证测试。",
      "note": "多见于车规（AEC-Q100）和无线模组手册，表示芯片在正式定型或整机送检前已完成可靠性摸底，但不等同最终整机认证。"
    },
    {
      "word": "interconnect",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "片内互连矩阵，总线互连",
      "enEx": "The bus matrix interconnect allows simultaneous CPU and DMA access to separate SRAM banks.",
      "zhEx": "总线矩阵互连允许 CPU 和 DMA 同时访问不同的 SRAM 存储体。",
      "note": "现代 MCU/SoC 架构核心词，既指片内总线矩阵（如 AXI Interconnect），也指外设间不经 CPU 的硬件触发互联（如定时器触发 ADC）。"
    },
    {
      "word": "reprogram",
      "pos": "v.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "重新编程，重新烧录",
      "enEx": "The bootloader allows the application Flash to be reprogrammed over UART.",
      "zhEx": "引导加载程序支持通过串口对应用区 Flash 进行重新烧录。",
      "note": "嵌入式场景下既指重新擦写 Flash/EEPROM 固件（ISP/OTA），也常指运行中修改外设控制寄存器或 FPGA 位流。"
    },
    {
      "word": "dedicated",
      "pos": "adj.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "专用的，独享的",
      "enEx": "A dedicated hardware CRC engine offloads checksum computation from the CPU.",
      "zhEx": "专用硬件 CRC 引擎可将校验和计算从 CPU 中卸载出来。",
      "note": "与 shared（共享）和 multiplexed（复用）相对，如专用电源引脚、专用 DMA 通道或专用调试口，无需担心资源冲突。"
    },
    {
      "word": "standalone",
      "pos": "adj.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "独立运行的，脱机的",
      "enEx": "The charger IC can operate in standalone mode without an I2C host.",
      "zhEx": "该充电管理芯片无需 I2C 主控即可在独立模式下工作。",
      "note": "硬件中指无需外接 MCU 干预即可通过外部电阻设定参数独立工作；软件中也指不依赖操作系统的裸机独立程序。"
    },
    {
      "word": "dereference",
      "pos": "v.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "解引用（通过指针访问内存）",
      "enEx": "BUG: kernel NULL pointer dereference, address: 0000000000000018",
      "zhEx": "错误：内核空指针解引用，访问地址：0000000000000018。",
      "note": "Linux 内核 Oops 日志头号杀手！看到 NULL pointer dereference 加小偏移地址，几乎肯定是结构体指针为 NULL 却访问了成员。"
    },
    {
      "word": "reentrant",
      "pos": "adj.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "可重入的",
      "enEx": "strtok() is not reentrant; use strtok_r() in multithreaded or interrupt-driven code.",
      "zhEx": "strtok() 不可重入，在多线程或中断驱动代码中请改用 strtok_r()。",
      "note": "函数执行到一半被中断或另一线程打断并再次进入时，若不依赖静态/全局变量且结果仍正确即为可重入，写 ISR 必检指标。"
    },
    {
      "word": "atomic",
      "pos": "adj.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "原子的（不可分割的）",
      "enEx": "BUG: scheduling while atomic: swapper/0/0/0x00010002",
      "zhEx": "错误：在原子上下文中发生了进程调度。",
      "note": "一指不可被打断的读改写操作（如 atomic_t）；二指内核报错 scheduling while atomic，说明你在关中断或持自旋锁期间调用了休眠函数。"
    },
    {
      "word": "concurrency",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "并发，并发执行",
      "enEx": "Device drivers must handle concurrency from SMP cores, interrupts, and user threads.",
      "zhEx": "设备驱动必须妥善处理来自多核 SMP、中断及用户线程的并发访问。",
      "note": "嵌入式多核与 RTOS 开发最核心的难题来源，竞态条件（Race Condition）由此而生，需靠互斥锁、自旋锁或无锁队列保护临界区。"
    },
    {
      "word": "contention",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "竞争，争用（锁或总线）",
      "enEx": "High spinlock contention across CPU cores severely degrades network throughput.",
      "zhEx": "多核间的高度自旋锁争用会严重拉低网络吞吐量。",
      "note": "既指多核抢同一把锁导致空转（lock contention），也指总线/DMA/双端供电引脚同时驱动造成的硬件冲突（bus contention）。"
    },
    {
      "word": "deadlock",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "死锁",
      "enEx": "WARNING: possible recursive locking detected — potential AB-BA deadlock.",
      "zhEx": "警告：检测到可能的递归加锁——存在潜在的 AB-BA 死锁风险。",
      "note": "两个线程互相持有对方等待的锁，或在持有自旋锁时未关中断而被同核中断重入抢锁导致系统彻底卡死；内核可用 Lockdep 排查。"
    },
    {
      "word": "livelock",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "活锁",
      "enEx": "Repeated lock backoff without jitter can cause a livelock with 100% CPU usage.",
      "zhEx": "无随机抖动的重复退避重试可能引发活锁，导致 CPU 占用率飙升至 100%。",
      "note": "与死锁（双方阻塞休眠）不同，活锁是线程都在不停改变状态、礼让重试，CPU 满载空转但业务毫无进展，常见于无锁 CAS 或总线冲突重试。"
    },
    {
      "word": "preemption",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "抢占（任务/内核抢占）",
      "enEx": "spin_lock() disables kernel preemption on the local CPU to prevent deadlocks.",
      "zhEx": "spin_lock() 会禁止当前 CPU 上的内核抢占以防止死锁。",
      "note": "RTOS 和抢占式 Linux（PREEMPT_RT）保障实时性的基础：高优先级任务可随时打断低优先级任务接管 CPU。"
    },
    {
      "word": "context switch",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "上下文切换",
      "enEx": "Excessive mutex wakeups cause frequent context switches and cache thrashing.",
      "zhEx": "过多的互斥锁唤醒会导致频繁上下文切换和缓存抖动。",
      "note": "保存当前任务的寄存器/栈指针/页表并恢复下一任务状态的过程；切换太频繁会吃掉大量 CPU 时间并污染指令和数据 Cache。"
    },
    {
      "word": "spinlock",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "自旋锁",
      "enEx": "Use spin_lock_irqsave() when a lock is shared between process and interrupt contexts.",
      "zhEx": "当锁在进程上下文与中断上下文间共享时，应使用 spin_lock_irqsave()。",
      "note": "拿不到锁就原地忙等不休眠，适合极短临界区和中断上下文；持锁期间严禁调用 msleep、kmalloc(GFP_KERNEL) 等可能睡眠的函数。"
    },
    {
      "word": "semaphore",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "信号量",
      "enEx": "A counting semaphore limits concurrent access to the shared hardware DMA pool.",
      "zhEx": "计数信号量用于限制对共享硬件 DMA 资源池的并发访问数量。",
      "note": "支持多计数且可在中断里释放（如 FreeRTOS 的 GiveFromISR），适合同步或限流；纯粹互斥优先用带优先级继承的 mutex。"
    },
    {
      "word": "wait queue",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "等待队列",
      "enEx": "wait_event_interruptible(dev->wq, dev->data_ready) puts the reader to sleep until data arrives.",
      "zhEx": "wait_event_interruptible() 会使读进程休眠，直到数据就绪后被唤醒。",
      "note": "Linux 驱动阻塞 read()/poll() 标配：进程挂队列休眠让出 CPU，中断收完数据后调 wake_up_interruptible() 唤醒。"
    },
    {
      "word": "workqueue",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "工作队列",
      "enEx": "Schedule a workqueue item from the ISR to perform I2C transfers in process context.",
      "zhEx": "在中断服务函数中调度工作队列项，以便在进程上下文中执行 I2C 传输。",
      "note": "Linux 最常用的中断下半部机制之一，由内核线程（kworker）执行，运行在进程上下文，因此允许休眠、调用互斥锁和慢速总线读写。"
    },
    {
      "word": "bottom half / top half",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "中断下半部 / 中断上半部",
      "enEx": "The top half acknowledges the hardware IRQ quickly and defers packet parsing to the bottom half.",
      "zhEx": "中断上半部快速应答硬件中断，并将数据包解析推迟到下半部处理。",
      "note": "Linux 中断拆分设计：上半部（HardIRQ）快进快出清标志，耗时处理交给下半部（SoftIRQ、Tasklet、Workqueue 或线程化中断）。"
    },
    {
      "word": "interrupt context",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "中断上下文",
      "enEx": "Never call copy_to_user() or mutex_lock() in interrupt context.",
      "zhEx": "切勿在中断上下文中调用 copy_to_user() 或 mutex_lock()。",
      "note": "无关联的进程实体（current 不可靠）且不可被调度器切走，因此严禁休眠、严禁触发缺页异常、分配内存只能用 GFP_ATOMIC。"
    },
    {
      "word": "process context",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "进程上下文",
      "enEx": "System calls like ioctl() and write() execute in process context and are allowed to sleep.",
      "zhEx": "像 ioctl() 和 write() 这类系统调用运行在进程上下文中，允许进入休眠。",
      "note": "内核代某个用户进程或内核线程执行代码时的环境，拥有独立内核栈与 task_struct，可安全调用阻塞 API、互斥锁和用户态数据拷贝。"
    },
    {
      "word": "page fault",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "缺页异常",
      "enEx": "Unable to handle kernel paging request at virtual address ffffff8000000000",
      "zhEx": "无法处理虚拟地址 ffffff8000000000 处的内核分页请求。",
      "note": "MMU 访问未映射或无权限的虚拟页时触发；用户态正常缺页由内核按需分配物理页，但内核态非预期缺页直接导致 Oops/Panic。"
    },
    {
      "word": "copy-on-write",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "写时复制（COW）",
      "enEx": "fork() uses copy-on-write so parent and child share physical pages until either writes.",
      "zhEx": "fork() 采用写时复制机制，父子进程共享物理页直到任一方尝试写入。",
      "note": "操作系统省内存提速度的经典优化：fork 后先把页表标为只读，谁真写数据时触发缺页异常再真正复制物理页，大幅降低进程创建开销。"
    },
    {
      "word": "virtual memory",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "虚拟内存",
      "enEx": "The MMU translates virtual memory addresses into physical RAM or peripheral addresses.",
      "zhEx": "MMU 负责将虚拟内存地址转换为物理 RAM 或外设寄存器地址。",
      "note": "带 MMU 的 Linux 芯片（如 Cortex-A）的核心基石，实现进程地址空间隔离；因此驱动不能直接解引用物理寄存器地址，需先映射。"
    },
    {
      "word": "memory-mapped (MMIO)",
      "pos": "adj.",
      "group": "手册句式与驱动",
      "full": "Memory-Mapped Input/Output",
      "zh": "内存映射 I/O 的",
      "enEx": "Map the memory-mapped (MMIO) register block with devm_ioremap_resource() before access.",
      "zhEx": "访问前请先用 devm_ioremap_resource() 映射内存映射 I/O 寄存器区域。",
      "note": "ARM/RISC-V 外设寄存器统一编址在内存空间，Linux 驱动需先 ioremap 映射虚拟地址，并用 readl/writel 读写防乱序。"
    },
    {
      "word": "device tree",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "设备树（DTS/DTB）",
      "enEx": "The bootloader passes the compiled device tree blob (DTB) address to the Linux kernel.",
      "zhEx": "引导程序将编译后的设备树二进制文件（DTB）地址传递给 Linux 内核。",
      "note": "嵌入式 Linux 与 Zephyr 描述板级硬件拓扑的标准方式，把引脚、中断号、寄存器基址从 C 代码剥离，实现一份内核镜像适配多块开发板。"
    },
    {
      "word": "compatible",
      "pos": "adj.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "兼容属性（设备树驱动匹配键）",
      "enEx": "compatible = \"ti,ads1115\", \"ti,ads1015\";",
      "zhEx": "兼容属性设为厂商加型号列表：优先匹配 ti,ads1115，其次回退匹配 ti,ads1015。",
      "note": "设备树里最重要的属性，格式为“厂商,型号”；内核通过比对设备树节点与驱动 of_match_table 中的 compatible 字符串触发 probe()。"
    },
    {
      "word": "platform driver",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "平台总线驱动",
      "enEx": "Register the SoC UART controller as a platform driver using module_platform_driver().",
      "zhEx": "使用 module_platform_driver() 将片上 UART 控制器注册为平台驱动。",
      "note": "Linux 为片上不可热插拔外设（如 GPIO、定时器、片内 UART/LCD）抽象的虚拟总线框架，与设备树配合完成资源获取和 probe 初始化。"
    },
    {
      "word": "character device",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "字符设备",
      "enEx": "Allocate a device number and register the character device with cdev_add().",
      "zhEx": "分配设备号并通过 cdev_add() 注册该字符设备。",
      "note": "Linux 三大设备驱动中最基础的一类（/dev/ 字节流节点），核心是注册含 open/read/write/ioctl 的 file_operations。"
    },
    {
      "word": "cross-compile",
      "pos": "v.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "交叉编译",
      "enEx": "make ARCH=arm64 CROSS_COMPILE=aarch64-linux-gnu- Image -j8",
      "zhEx": "指定架构为 arm64 与交叉工具链前缀，并行编译内核镜像。",
      "note": "在 x86 主机编译 ARM/RISC-V 代码；板端报 Exec format error 多半是漏配 CROSS_COMPILE 编成了 x86 程序。"
    },
    {
      "word": "linker script",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "链接脚本（.ld / .sct）",
      "enEx": "ld: region 'FLASH' overflowed by 4096 bytes — check the linker script.",
      "zhEx": "链接器报错：FLASH 区域溢出 4096 字节——请检查链接脚本。",
      "note": "决定 .text/.data/.bss 和中断向量表放在哪段 Flash/RAM 的蓝图；写 Bootloader 跳转或把高频函数放 ITCM 必改此文件。"
    },
    {
      "word": "undefined reference",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "未定义的引用（链接期找不到实现）",
      "enEx": "main.c:42: undefined reference to `HAL_UART_Transmit'",
      "zhEx": "main.c 第 42 行：对符号 `HAL_UART_Transmit` 的引用未定义。",
      "note": "GCC 链接阶段第一常见报错！说明头文件声明过了（编译已过），但对应的 .c 源文件漏进工程、静态库顺序放反，或 C++ 调 C 漏了 extern \"C\"。"
    },
    {
      "word": "segmentation fault",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "段错误（非法内存访问 SIGSEGV）",
      "enEx": "Program received signal SIGSEGV, Segmentation fault at 0x00000000.",
      "zhEx": "程序收到 SIGSEGV 信号，在地址 0x00000000 处发生段错误。",
      "note": "嵌入式 Linux 应用崩溃头号元凶，常见于空指针/野指针解引用、数组越界踩栈或修改只读字符串常量；可借助 Core Dump 和 GDB 定位。"
    },
    {
      "word": "stack overflow",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "栈溢出",
      "enEx": "FreeRTOS hook triggered: Stack overflow detected in task 'NetTask'.",
      "zhEx": "触发 FreeRTOS 钩子函数：在任务 'NetTask' 中检测到栈溢出。",
      "note": "MCU 与 RTOS 极高发顽疾！在函数里定义超大局部数组、深递归或中断嵌套过深会冲破栈底踩坏相邻变量，应改用静态/堆分配或加大任务栈。"
    },
    {
      "word": "memory leak",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "内存泄漏",
      "enEx": "kmemleak: 12 new suspected memory leaks detected during driver unload.",
      "zhEx": "内核内存泄漏检测器：在驱动卸载期间发现 12 处疑似新增内存泄漏。",
      "note": "动态申请内存（malloc/kmalloc）后未释放；嵌入式设备常年运行，微小泄漏累积数天也会 OOM 崩溃，可用 valgrind/kmemleak 排查。"
    },
    {
      "word": "undefined behavior",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "未定义行为（UB）",
      "enEx": "warning: left shift of negative value is undefined behavior [-Wshift-negative-value]",
      "zhEx": "警告：对负数执行左移操作属于未定义行为。",
      "note": "C/C++ 最隐蔽的跨优化级别坑（如不开 -O2 正常、开 -O2 逻辑消失），常见于有符号溢出、移位超位宽、未初始化变量和严格别名违例。"
    },
    {
      "word": "symbol table",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "符号表",
      "enEx": "Run 'arm-none-eabi-nm -S --size-sort app.elf' to inspect the symbol table.",
      "zhEx": "运行 'arm-none-eabi-nm -S --size-sort app.elf' 查看符号表及各符号占用大小。",
      "note": "记录函数名、全局变量名及其地址和大小的清单（存在 ELF 文件或内核 /proc/kallsyms 中），是优化 Flash/RAM 占用和还原崩溃栈的关键。"
    },
    {
      "word": "relocation",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "重定位",
      "enEx": "relocation truncated to fit: R_ARM_THM_CALL against symbol `foo'",
      "zhEx": "重定位截断以适配字段：针对符号 `foo` 的 Thumb 跳转指令超出寻址范围。",
      "note": "链接器或动态加载器把符号最终地址填回机器指令偏移的过程；MCU 跨远距离区段跳转或 U-Boot 搬移自身到高地址 RAM 时常遇到该词。"
    },
    {
      "word": "stripping",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "",
      "zh": "剥离（移除调试信息与符号）",
      "enEx": "Stripping debug symbols with 'aarch64-linux-gnu-strip' reduced the binary size by 75%.",
      "zhEx": "使用 'aarch64-linux-gnu-strip' 剥离调试符号后，可执行文件体积缩减了 75%。",
      "note": "嵌入式根文件系统瘦身常规操作，但发布前务必保留一份未 strip 的原版 ELF 归档，否则现场出 Core Dump 时无法对照行号反推崩溃点。"
    },
    {
      "word": "sysfs / procfs",
      "pos": "n.",
      "group": "手册句式与驱动",
      "full": "System Filesystem / Process Filesystem",
      "zh": "系统虚拟文件系统 / 进程虚拟文件系统",
      "enEx": "Expose sensor calibration attributes via sysfs under /sys/class/iio/ and inspect IRQ counts in /proc/interrupts.",
      "zhEx": "通过 /sys/class/iio/ 下的 sysfs 导出传感器校准属性，并在 /proc/interrupts 中查看中断计数。",
      "note": "Linux 调试驱动的免写测试程序神器：sysfs 暴露设备模型与参数节点供 echo/cat 控制，procfs 查看中断、内存、CPU 与进程实时运行状态。"
    },
    {
      "word": "POR",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Power-On Reset",
      "zh": "上电复位",
      "enEx": "The device has an integrated power-on reset (POR) / power-down reset (PDR) circuitry that keeps the MCU in reset until VDD reaches the threshold.",
      "zhEx": "芯片内置上电复位（POR）/掉电复位（PDR）电路，在 VDD 达到阈值前始终保持 MCU 处于复位状态。",
      "note": "芯片上电自动拉低内部复位信号，待电源爬升过约 1.72 V 后释放，确保内部寄存器和内核从确定状态启动，免去外部上电复位芯片。"
    },
    {
      "word": "PDR",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Power-Down Reset",
      "zh": "掉电复位",
      "enEx": "When VDD drops below the PDR threshold, the device is immediately forced into reset mode to prevent unpredictable execution.",
      "zhEx": "当 VDD 跌落至掉电复位阈值以下时，器件会立即强制进入复位状态，防止程序出现不可预测的异常执行。",
      "note": "大封装 STM32F407 提供 PDR_ON 引脚，正常使用必须接 VDD 以使能内部掉电复位；仅在接入外部专用复位监控芯片时才可接地关闭。"
    },
    {
      "word": "BOR",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Brownout Reset",
      "zh": "欠压复位（掉电阈值复位）",
      "enEx": "At power-on, BOR is always active and ensures proper operation starting from 1.8 V.",
      "zhEx": "上电时欠压复位始终生效，确保芯片在电压达到 1.8 V 后才正常启动运行。",
      "note": "比 POR/PDR 可配置更精细的 3 档欠压阈值（通过选项字节设置），防止电池供电电压跌落时 Flash 误写或程序跑飞。"
    },
    {
      "word": "PVD",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Programmable Voltage Detector",
      "zh": "可编程电压监测器",
      "enEx": "The programmable voltage detector (PVD) monitors the VDD power supply by comparing it to a threshold selected by the PLS[2:0] bits.",
      "zhEx": "可编程电压监测器（PVD）通过将 VDD 电源电压与 PLS[2:0] 位选定的阈值进行比较来实施监控。",
      "note": "与直接复位的 BOR 不同，PVD 在电压跌破预警线时触发 EXTI16 中断，给软件留出掉电前紧急保存关键参数到 Flash 或备份 SRAM 的窗口。"
    },
    {
      "word": "NRST",
      "pos": "符号",
      "group": "缩写与符号",
      "full": "Active-Low External Reset Pin",
      "zh": "低电平有效外部复位引脚",
      "enEx": "The NRST pin is bidirectional and includes a permanent internal pull-up resistor RPU.",
      "zhEx": "NRST 引脚为双向引脚，内部集成了永久使能的上拉电阻 RPU。",
      "note": "前缀 N 表示低电平有效；STM32 内部自带约 40 kΩ 上拉，原理图外接 100 nF 滤波电容接地即可，内部复位时该脚也会对外输出低脉冲。"
    },
    {
      "word": "VREF+ / VREF-",
      "pos": "符号",
      "group": "缩写与符号",
      "full": "Positive / Negative Analog Reference Voltage",
      "zh": "正/负模拟基准电压",
      "enEx": "VREF+ is the positive analog reference voltage for the ADC and DAC and must be kept between 1.8 V and VDDA.",
      "zhEx": "VREF+ 是 ADC 和 DAC 的正模拟参考电压，必须保持在 1.8 V 至 VDDA 之间。",
      "note": "仅 100 脚及以上封装独立引出，且严禁高于 VDDA；小封装内部与 VDDA 短接。外接高精度基准源（如 2.5 V）可直接决定 ADC 绝对精度。"
    },
    {
      "word": "VBAT",
      "pos": "符号",
      "group": "缩写与符号",
      "full": "Backup Battery Power Supply",
      "zh": "备份域电池供电引脚",
      "enEx": "The VBAT pin powers the RTC, the external 32 kHz oscillator, and the backup registers when VDD is switched off.",
      "zhEx": "当主电源 VDD 断开时，VBAT 引脚为实时时钟（RTC）、外部 32 kHz 晶振以及备份寄存器提供供电。",
      "note": "硬件设计高频坑点：即使项目不使用纽扣电池，VBAT 也必须直接连到 VDD 并加 100 nF 去耦电容，绝对不能悬空，否则备份域工作异常。"
    },
    {
      "word": "VDD / VSS",
      "pos": "符号",
      "group": "缩写与符号",
      "full": "Digital Supply Voltage / Digital Ground",
      "zh": "数字供电正极 / 数字地",
      "enEx": "Every VDD/VSS pair must be externally connected to the power supply and ground with a 100 nF ceramic decoupling capacitor placed close to the pins.",
      "zhEx": "每一对 VDD/VSS 引脚都必须在外部接至电源和地，并在引脚附近紧贴放置 100 nF 陶瓷去耦电容。",
      "note": "芯片通常有多组分散的 VDD/VSS 引脚，分别给不同 I/O 组和内核供电；画板时必须全部接通并就近去耦，漏接任意一对都可能引发异常复位。"
    },
    {
      "word": "VDDA / VSSA",
      "pos": "符号",
      "group": "缩写与符号",
      "full": "Analog Supply Voltage / Analog Ground",
      "zh": "模拟供电正极 / 模拟地",
      "enEx": "VDDA and VSSA must always be connected to VDD and VSS respectively, even if the ADC and DAC peripherals are not used.",
      "zhEx": "即使未使用 ADC 和 DAC 外设，VDDA 和 VSSA 也必须始终分别连接到 VDD 和 VSS。",
      "note": "VDDA 不仅供 ADC/DAC，还供内部 POR/PDR、PLL 和 RC 振荡器！不接 VDDA 芯片根本无法启动；模拟精度要求高时需经磁珠滤波后独立供电。"
    },
    {
      "word": "VCAP",
      "pos": "符号",
      "group": "缩写与符号",
      "full": "Internal Voltage Regulator Decoupling Capacitor Pin",
      "zh": "内部稳压器滤波电容引脚",
      "enEx": "Two external 2.2 µF low-ESR ceramic capacitors must be connected between VCAP_1, VCAP_2 and VSS to stabilize the internal 1.2 V regulator.",
      "zhEx": "必须在 VCAP_1、VCAP_2 与 VSS 之间各接一颗 2.2 µF 低 ESR 陶瓷电容，以稳定内部 1.2 V 稳压器。",
      "note": "STM32F4 高危坑点：VCAP_1/VCAP_2 为内部 1.2 V LDO 输出，严禁接 3.3 V/VDD（必烧），只能接 2.2 µF 电容到地。"
    },
    {
      "word": "FT / FTf",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Five-Volt Tolerant I/O / Five-Volt Tolerant I/O with I2C Fast-Mode Plus",
      "zh": "5 V 容忍 I/O / 支持 I2C 快速增强模式的 5 V 容忍 I/O",
      "enEx": "Pins marked FT in the pin definition table are 5 V tolerant when configured in digital input or open-drain output mode.",
      "zhEx": "引脚定义表中标为 FT 的引脚在配置为数字输入或开漏输出模式时可容忍 5 V 电压。",
      "note": "接 5 V 器件必查：FT 脚仅在数字输入且关上下拉时耐 5 V，配成模拟模式仍严禁超 VDDA；FTf 还支持 20 mA 灌电流 FM+。"
    },
    {
      "word": "TTa / TC",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "3.3 V Tolerant I/O (ADC-Capable) / Standard 3.3 V I/O",
      "zh": "3.3 V 容忍模拟型 I/O / 标准 3.3 V I/O",
      "enEx": "TTa pins are strictly 3.3 V tolerant I/Os directly connected to analog inputs and must never exceed VDDA + 0.3 V.",
      "zhEx": "TTa 引脚是直接连至模拟输入通道的严格 3.3 V 耐压 I/O，其输入电压绝对不可超过 VDDA + 0.3 V。",
      "note": "引脚表见 TTa（如 PA4/PA5）或 TC 即代表不耐 5 V！误接 5 V 会击穿钳位二极管，轻则 ADC 采样全漂，重则烧毁引脚。"
    },
    {
      "word": "AF / AFR",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Alternate Function / Alternate Function Register",
      "zh": "复用功能 / 复用功能配置寄存器",
      "enEx": "Each I/O pin can be mapped to one of up to 16 alternate functions (AF0 to AF15) through the GPIOx_AFRL and GPIOx_AFRH registers.",
      "zhEx": "每个 I/O 引脚均可通过 GPIOx_AFRL 和 GPIOx_AFRH 寄存器映射到最多 16 种复用功能（AF0 至 AF15）之一。",
      "note": "写外设驱动必查手册 AF 映射表；配置串口、SPI 或定时器时漏配 AFR 或填错 AF 编号，是最常见的引脚无输出波形原因。"
    },
    {
      "word": "Hi-Z",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "High Impedance",
      "zh": "高阻态",
      "enEx": "During and just after reset, the alternate functions are disabled and the I/O ports are kept in input floating (Hi-Z) mode.",
      "zhEx": "在复位期间及复位刚结束时，复用功能未激活，I/O 端口处于浮空输入（高阻态）模式。",
      "note": "高阻态对外部总线既不拉高也不拉低，适合多机共享总线隔离；但未用引脚若长期处于数字浮空高阻态易拾取干扰并增加漏电，应设为模拟输入。"
    },
    {
      "word": "VIL / VIH",
      "pos": "符号",
      "group": "缩写与符号",
      "full": "Low-Level Input Voltage / High-Level Input Voltage",
      "zh": "输入低电平阈值 / 输入高电平阈值",
      "enEx": "To guarantee reliable logic recognition, input signals must remain below VIL(max) for logic 0 and above VIH(min) for logic 1.",
      "zhEx": "为保证可靠的逻辑识别，输入信号在逻辑 0 时必须低于 VIL(max)，在逻辑 1 时必须高于 VIH(min)。",
      "note": "跨电压域直连（如 1.8 V 连 3.3 V）必核对：电平落入 VIL 与 VIH 间不定区会误判，并引发 CMOS 输入级直通耗电。"
    },
    {
      "word": "VOL / VOH",
      "pos": "符号",
      "group": "缩写与符号",
      "full": "Low-Level Output Voltage / High-Level Output Voltage",
      "zh": "输出低电平电压 / 输出高电平电压",
      "enEx": "The guaranteed VOL and VOH output levels are specified at a given sink or source current IIO.",
      "zhEx": "手册给出的 VOL 和 VOH 保证电平值均是在特定灌电流或拉电流 IIO 条件下测得的。",
      "note": "输出电流越大，受内部导通电阻影响 VOL 抬高、VOH 跌落；接口设计需保证发送端 VOH(min) 大于接收端 VIH(min)。"
    },
    {
      "word": "IOL / IOH",
      "pos": "符号",
      "group": "缩写与符号",
      "full": "Low-Level Output Sink Current / High-Level Output Source Current",
      "zh": "输出低电平灌电流 / 输出高电平拉电流",
      "enEx": "The maximum current sunk (IOL) or sourced (IOH) by any single I/O pin must not exceed 25 mA.",
      "zhEx": "任意单个 I/O 引脚的最大灌电流（IOL）或拉电流（IOH）均不得超过 25 mA。",
      "note": "单脚极限 25 mA 不代表所有脚可同时满载！还须核对总电源/地电流上限（如 120 mA），大负载务必外加三极管或 MOS 驱动。"
    },
    {
      "word": "IINJ",
      "pos": "符号",
      "group": "缩写与符号",
      "full": "Injected Current",
      "zh": "引脚注入电流",
      "enEx": "A negative injection current (IINJ) occurs when VIN drops below VSS, which may degrade the accuracy of adjacent ADC channels.",
      "zhEx": "当输入电压 VIN 低于 VSS 时会产生负向注入电流（IINJ），这可能会劣化相邻 ADC 通道的采样精度。",
      "note": "即便外部串电阻将超压注入电流限制在手册绝对最大值（如 ±5 mA）内不烧芯片，负注入电流仍会通过硅衬底串扰导致 ADC 读数严重偏移。"
    },
    {
      "word": "ILKG",
      "pos": "符号",
      "group": "缩写与符号",
      "full": "Input Leakage Current",
      "zh": "输入漏电流",
      "enEx": "The I/O input leakage current (ILKG) is specified within ±1 µA across the operating voltage range.",
      "zhEx": "在工作电压范围内，I/O 引脚的输入漏电流（ILKG）规格限制在 ±1 µA 以内。",
      "note": "在电池低功耗或兆欧级高阻分压采样电路中不可忽略：1 µA 漏电流流过 1 MΩ 源阻抗就会凭空引入 1 V 误差，设计分压电阻阻值必须权衡功耗与 ILKG。"
    },
    {
      "word": "RPU / RPD",
      "pos": "符号",
      "group": "缩写与符号",
      "full": "Weak Internal Pull-Up / Pull-Down Resistor",
      "zh": "内部弱上拉/下拉电阻",
      "enEx": "The internal weak pull-up (RPU) and pull-down (RPD) resistors have a typical value of 40 kΩ (30 to 50 kΩ).",
      "zhEx": "内部弱上拉（RPU）与下拉（RPD）电阻典型值为 40 kΩ（范围 30 至 50 kΩ）。",
      "note": "内部上下拉阻值偏大且工艺离散度宽，只适合按键检测或闲置脚防悬空；I2C 总线或长线抗干扰场景切忌偷懒用内部上拉，必须外接 2.2~4.7 kΩ 电阻。"
    },
    {
      "word": "ESR",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Equivalent Series Resistance",
      "zh": "等效串联电阻",
      "enEx": "Select a quartz crystal with an ESR low enough to guarantee a sufficient gain margin for reliable HSE oscillator startup.",
      "zhEx": "应选用 ESR 足够低的石英晶体，以保证外部高速（HSE）振荡器具备充足的增益裕量从而可靠起振。",
      "note": "数据手册中两大高频出现场景：一是无源晶振选型（ESR 过大会导致低温不起振）；二是 LDO/VCAP 滤波电容选型（ESR 超标会引发稳压环路自激振荡）。"
    },
    {
      "word": "TA / TJ",
      "pos": "符号",
      "group": "缩写与符号",
      "full": "Ambient Temperature / Junction Temperature",
      "zh": "环境温度 / 芯片结温",
      "enEx": "The device must be operated such that the junction temperature TJ never exceeds 105 °C at the maximum ambient temperature TA.",
      "zhEx": "器件工作时必须确保在最高环境温度 TA 下，芯片内部结温 TJ 绝对不超过 105 °C。",
      "note": "切忌把器件手册标注的环境温度上限（如工业级 85 °C）当成芯片表面温度上限；满载密闭外壳内自身发热会使 TJ 显著高于 TA，需结合热阻核算。"
    },
    {
      "word": "ΘJA",
      "pos": "符号",
      "group": "缩写与符号",
      "full": "Junction-to-Ambient Thermal Resistance",
      "zh": "结到环境热阻",
      "enEx": "The thermal resistance junction-to-ambient (ΘJA) is given in °C/W and depends strongly on the package and PCB copper layout.",
      "zhEx": "结到环境热阻（ΘJA）的单位为 °C/W，其数值高度依赖封装形式与 PCB 敷铜面积。",
      "note": "热设计核心公式 TJ = TA + PD × ΘJA。封装越小（如 WLCSP、LQFP64）热阻越大，完整地平面与散热过孔可显著压低实测 ΘJA。"
    },
    {
      "word": "PD",
      "pos": "符号",
      "group": "缩写与符号",
      "full": "Power Dissipation",
      "zh": "耗散功率（功耗）",
      "enEx": "The maximum allowed power dissipation PD is determined by the formula (TJ(max) − TA) / ΘJA.",
      "zhEx": "允许的最大耗散功率 PD 由公式 (TJ(max) − TA) / ΘJA 决定。",
      "note": "芯片总耗散功率不仅包含主频运行的内核动态功耗，还包含 I/O 驱动大电流负载时在内部输出级消耗的热量；长期超限会加速硅片老化甚至热失控。"
    },
    {
      "word": "tSU / tH",
      "pos": "符号",
      "group": "缩写与符号",
      "full": "Setup Time / Hold Time",
      "zh": "建立时间 / 保持时间",
      "enEx": "Input data must remain valid for at least the setup time tSU before and the hold time tH after the sampling clock edge.",
      "zhEx": "输入数据在采样时钟沿到来之前至少需保持有效 tSU（建立时间），在时钟沿之后至少需维持 tH（保持时间）。",
      "note": "核对 SPI、FSMC、SDIO 时序图的核心指标；违背 tSU 或 tH 会导致亚稳态或偶发错码，可通过降频、加等待周期或调相位解决。"
    },
    {
      "word": "tr / tf",
      "pos": "符号",
      "group": "缩写与符号",
      "full": "Rise Time / Fall Time",
      "zh": "上升时间 / 下降时间",
      "enEx": "The output rise time tr and fall time tf vary with the capacitive load CL and the configured GPIO output speed.",
      "zhEx": "输出信号的上升时间 tr 和下降时间 tf 会随负载电容 CL 以及所配置的 GPIO 输出速度档位而变化。",
      "note": "通常按 10%~90% 幅值测量。GPIO_OSPEEDR 配太低会边沿拖尾致高速通信失败；全配最高速则会激起振铃与严重 EMI 辐射。"
    },
    {
      "word": "DuCy",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Duty Cycle",
      "zh": "占空比",
      "enEx": "When using an external clock source in bypass mode, its duty cycle (DuCy) must stay within 30% to 70%.",
      "zhEx": "在旁路模式下使用外部有源时钟源时，其占空比（DuCy）必须保持在 30% 至 70% 之间。",
      "note": "高频出现在外部时钟输入规范、I2C 快速模式高低电平比及定时器 PWM 章节；有源晶振或外部时钟占空比严重失真会违背芯片内部触发器脉宽下限。"
    },
    {
      "word": "LSB / MSB",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Least Significant Bit / Most Significant Bit",
      "zh": "最低有效位 / 最高有效位",
      "enEx": "For a 12-bit ADC, 1 LSB equals VREF+ / 4096, and the SPI shift register can be configured for either MSB-first or LSB-first transfer.",
      "zhEx": "对于 12 位 ADC，1 LSB 等于 VREF+ / 4096；SPI 移位寄存器可配置为高位先行（MSB-first）或低位先行（LSB-first）传输。",
      "note": "手册中兼具两层含义：串行通信中指数据先发高位还是低位；ADC/DAC 指标表中指最小量化阶梯单位（如 ±2 LSB 表示误差在 2 个最小分辨码以内）。"
    },
    {
      "word": "INL",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Integral Nonlinearity",
      "zh": "积分非线性误差",
      "enEx": "The typical integral nonlinearity (INL) of the 12-bit ADC is ±1.5 LSB over the full input voltage range.",
      "zhEx": "该 12 位 ADC 在满量程输入电压范围内的典型积分非线性误差（INL）为 ±1.5 LSB。",
      "note": "衡量实际 ADC/DAC 传输曲线偏离理想直线的最大弯曲度；与零点失调和增益误差不同，INL 无法通过简单的两点线性校准完全消除。"
    },
    {
      "word": "DNL",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Differential Nonlinearity",
      "zh": "微分非线性误差",
      "enEx": "A differential nonlinearity (DNL) bounded within ±1 LSB guarantees no missing codes across the conversion range.",
      "zhEx": "将微分非线性误差（DNL）限定在 ±1 LSB 以内，可确保整个转换范围内不会出现丢码现象。",
      "note": "反映相邻量化台阶偏离 1 LSB 的程度；ADC 若 DNL 小于 −1 LSB 会出现永远采不到的“丢码”，DAC 则会丧失单调性。"
    },
    {
      "word": "TUE",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Total Unadjusted Error",
      "zh": "总未调整误差",
      "enEx": "The total unadjusted error (TUE) represents the worst-case combination of offset, gain, INL, and DNL errors without calibration.",
      "zhEx": "总未调整误差（TUE）表示在未经软件校准的情况下，失调、增益、INL 和 DNL 误差叠加后的最坏综合误差。",
      "note": "评估不校准直接读 ADC 时最贴近实战的指标；若外部信号源内阻过大而 ADC 采样周期（SMP）设得太短，实际误差会远超手册标称的 TUE。"
    },
    {
      "word": "THD",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Total Harmonic Distortion",
      "zh": "总谐波失真",
      "enEx": "Total harmonic distortion (THD) measures the ratio of the sum of harmonic powers to the fundamental tone power in dB.",
      "zhEx": "总谐波失真（THD）以 dB 为单位，衡量各次谐波总功率与基波信号功率之比。",
      "note": "音频 DAC 与交流采样核心动态指标，负值越大失真越小（如 −75 dB 优于 −60 dB）；输入削波或驱动不足会让 THD 急剧恶化。"
    },
    {
      "word": "PSRR",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Power Supply Rejection Ratio",
      "zh": "电源抑制比",
      "enEx": "A high power supply rejection ratio (PSRR) indicates strong immunity of the analog circuit to ripple on the supply rail.",
      "zhEx": "高电源抑制比（PSRR）表明模拟电路对电源轨上的纹波干扰具有很强的抑制能力。",
      "note": "单位为 dB（数值越大越好），注意 PSRR 随干扰频率升高而显著衰减！给模拟电路或 LDO 供电若前级为高频开关电源，仍需额外 LC/磁珠滤波。"
    },
    {
      "word": "SNR",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Signal-to-Noise Ratio",
      "zh": "信噪比",
      "enEx": "The signal-to-noise ratio (SNR) of the integrated 12-bit ADC reaches around 70 dB under clean reference and layout conditions.",
      "zhEx": "在基准干净且布局良好的条件下，片内 12 位 ADC 的信噪比（SNR）可达约 70 dB。",
      "note": "理想 N 位 ADC 理论量化信噪比为 6.02N + 1.76 dB（12 位约 74 dB）；实际数字地串扰、电源纹波与时钟抖动会拉低实测值。"
    },
    {
      "word": "ENOB",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Effective Number of Bits",
      "zh": "有效位数",
      "enEx": "Taking both noise and distortion into account, the effective number of bits (ENOB) of a 12-bit MCU ADC is typically 10.5 to 11 bits.",
      "zhEx": "综合考虑噪声与谐波失真后，一颗 12 位 MCU 内置 ADC 的有效位数（ENOB）通常在 10.5 至 11 位之间。",
      "note": "选型防坑金指标：标称 12 位 ADC 不等于 12 位无噪声！按 (SINAD−1.76)/6.02 换算，高精度测量要盯 ENOB 而非标称位数。"
    },
    {
      "word": "MSPS",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Mega Samples Per Second",
      "zh": "兆采样每秒（百万次采样/秒）",
      "enEx": "Each 12-bit ADC achieves up to 2.4 MSPS in single mode, or up to 7.2 MSPS in triple interleaved mode.",
      "zhEx": "每个 12 位 ADC 在单通道模式下最高可达 2.4 MSPS，在三路交替采样模式下最高可达 7.2 MSPS。",
      "note": "峰值 MSPS 常附苛刻前提（如 VDDA ≥ 2.4 V、3 周期采样、36 MHz ADCCLK）；外接高阻源被迫拉长采样周期后速率会大降。"
    },
    {
      "word": "DMIPS",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Dhrystone Million Instructions Per Second",
      "zh": "Dhrystone 基准每秒百万条指令数",
      "enEx": "Running at up to 168 MHz, the Arm Cortex-M4 processor delivers 210 DMIPS (1.25 DMIPS/MHz) on the Dhrystone 2.1 benchmark.",
      "zhEx": "Arm Cortex-M4 处理器在最高 168 MHz 主频下运行 Dhrystone 2.1 基准测试，可提供 210 DMIPS（1.25 DMIPS/MHz）的算力。",
      "note": "MCU 整数算力横向标尺，但峰值依赖 Flash 零等待加速开启，且只反映整数运算，浮点与 DSP 性能需另看 FPU 与 CoreMark。"
    },
    {
      "word": "ART",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Adaptive Real-Time Memory Accelerator",
      "zh": "自适应实时存储器加速器",
      "enEx": "The ART Accelerator allows zero-wait-state execution from Flash memory at CPU frequencies up to 168 MHz.",
      "zhEx": "ART 加速器使 CPU 在高达 168 MHz 的主频下仍能实现近似零等待周期的 Flash 代码执行。",
      "note": "Flash 访问远慢于 168 MHz 主频（需配 5 等待周期），靠 ART 缓存与预取实现零等待提速；裸机漏开 FLASH_ACR 缓存位性能会暴跌。"
    },
    {
      "word": "CCM",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Core Coupled Memory",
      "zh": "内核耦合存储器",
      "enEx": "The 64-Kbyte CCM data RAM is directly connected to the D-bus of the CPU core and cannot be accessed by DMA controllers.",
      "zhEx": "64 KB 的 CCM 数据 RAM 直接挂载在 CPU 内核的 D 总线上，无法被 DMA 控制器访问。",
      "note": "STM32F407 经典大坑：CCM（0x10000000）仅 CPU 可直访、极快，但 DMA/以太网/USB 均无法访问，切忌放 DMA 缓冲区。"
    },
    {
      "word": "BKIN",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Break Input",
      "zh": "刹车输入（硬件紧急封锁 PWM）",
      "enEx": "Advanced-control timers (TIM1 and TIM8) include a break input (BKIN) to asynchronously force PWM outputs into a safe state during faults.",
      "zhEx": "高级控制定时器（TIM1 和 TIM8）包含刹车输入（BKIN），可在故障发生时异步将 PWM 输出强制切至安全状态。",
      "note": "电机驱动与逆变器保命引脚：将外部硬件过流比较器接入 BKIN，故障时硬件在纳秒级直接关闭互补 PWM 防止上下桥臂直通炸管，完全不依赖 CPU 响应中断。"
    },
    {
      "word": "ETR",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "External Trigger Input",
      "zh": "定时器外部触发输入",
      "enEx": "The timer external trigger input (ETR) can serve as an external clock source or clear the output compare reference signal.",
      "zhEx": "定时器的外部触发输入（ETR）既可作为外部时钟源使用，也可用于逐周期清零输出比较参考信号。",
      "note": "高级与通用定时器标配引脚（TIMx_ETR），内置数字滤波、极性选择与分频器，非常适合高频外部脉冲精准计数，以及开关电源的逐周期硬件限流。"
    },
    {
      "word": "NSS",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Negative Slave Select",
      "zh": "低电平有效 SPI 从机片选",
      "enEx": "The NSS pin can be managed either by hardware or by software using the SSM and SSI bits in the SPI_CR1 register.",
      "zhEx": "NSS 引脚既可由硬件管理，也可通过 SPI_CR1 寄存器中的 SSM 和 SSI 位由软件管理。",
      "note": "SPI 高频坑：主机未开软件片选（SSM=1, SSI=1）时，硬件 NSS 拉低会触发 MODF 关断 SPI，实战多用普通 GPIO 控片选。"
    },
    {
      "word": "MISO / MOSI",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Master In Slave Out / Master Out Slave In",
      "zh": "主入从出 / 主出从入（SPI 数据线）",
      "enEx": "In full-duplex SPI communication, data shifts out on MOSI and shifts in on MISO simultaneously on each SCK clock edge.",
      "zhEx": "在全双工 SPI 通信中，每个 SCK 时钟沿都会同步在 MOSI 上移出数据并在 MISO 上移入数据。",
      "note": "与 UART 交叉接法不同，SPI 遵循同名直连（MOSI 接 MOSI、MISO 接 MISO）；多从机挂接时未选中的从机 MISO 须保持高阻态。"
    },
    {
      "word": "SCL / SDA",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Serial Clock Line / Serial Data Line",
      "zh": "I2C 串行时钟线 / 串行数据线",
      "enEx": "Both SCL and SDA are bidirectional open-drain lines that require external pull-up resistors to VDD.",
      "zhEx": "SCL 和 SDA 均为双向开漏信号线，必须外接上拉电阻至 VDD。",
      "note": "I2C 引脚务必配成复用开漏（AF_OD），切勿推挽输出以免回 ACK 时电源对地短路；PCB 上必须外接 2.2~4.7 kΩ 上拉电阻。"
    },
    {
      "word": "SMBA",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "SMBus Alert",
      "zh": "系统管理总线报警信号",
      "enEx": "The I2C interface supports SMBus 2.0 protocol with an optional SMBA pin allowing slave devices to request host attention.",
      "zhEx": "该 I2C 接口支持 SMBus 2.0 协议，提供可选的 SMBA 引脚以便从设备主动向主机发出中断请求。",
      "note": "引脚复用表中常紧跟 I2C_SCL/SDA；普通 I2C 应用（OLED、EEPROM、传感器）无需 SMBA，该引脚可照常复用给其他外设或 GPIO。"
    },
    {
      "word": "CTS / RTS",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Clear To Send / Request To Send",
      "zh": "清除发送 / 请求发送（串口硬件流控）",
      "enEx": "The USART provides hardware flow control via the active-low nRTS output and nCTS input to prevent receiver FIFO overflow.",
      "zhEx": "USART 通过低电平有效的 nRTS 输出和 nCTS 输入实现硬件流控，防止接收缓冲区溢出。",
      "note": "高速无线模组透传常用，两端须交叉连接（RTS 接对端 CTS）；不用流控切勿在代码里误开硬件流控，否则 nCTS 悬空会卡死串口发送。"
    },
    {
      "word": "IrDA",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Infrared Data Association",
      "zh": "红外数据协会（红外串行协议）",
      "enEx": "The USART integrates an IrDA SIR ENDEC module supporting half-duplex infrared transmission up to 115.2 kbit/s.",
      "zhEx": "USART 内部集成了 IrDA 慢速红外编解码模块，支持最高 115.2 kbit/s 的半双工红外通信。",
      "note": "开启 USART IrDA 模式后硬件会将低电平调制成 3/16 位宽窄脉冲驱动红外收发器；它不是家电遥控的 38 kHz 载波，切勿混淆。"
    },
    {
      "word": "LIN",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Local Interconnect Network",
      "zh": "局域互联网络（汽车单线总线）",
      "enEx": "The USART supports LIN master break generation and LIN slave break detection for low-cost automotive sub-networks.",
      "zhEx": "USART 支持 LIN 主机同步间隔场（Break）发送及从机检测，适用于低成本汽车车身子网络。",
      "note": "汽车车窗、雨刷等低速节点（≤20 kbps）常用的低成本 CAN 补充方案；MCU 仅提供逻辑层，外围必须加 12 V LIN 收发器（如 TJA1021）。"
    },
    {
      "word": "bxCAN",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Basic Extended Controller Area Network",
      "zh": "基本扩展型 CAN 控制器",
      "enEx": "The two bxCAN interfaces comply with CAN 2.0A and 2.0B (Active) specifications and support bit rates up to 1 Mbit/s.",
      "zhEx": "芯片内置的两个 bxCAN 接口符合 CAN 2.0A 与 2.0B（主动）规范，支持最高 1 Mbit/s 的通信速率。",
      "note": "ST 传统 CAN 2.0 外设简称（区别 FDCAN）。经典大坑：CAN2 与 CAN1 共用 28 组滤波器，只用 CAN2 也必须开 CAN1 时钟！"
    },
    {
      "word": "OTG",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "On-The-Go",
      "zh": "USB 主从双角色便携协议",
      "enEx": "The USB OTG full-speed controller can operate as a USB host, a USB peripheral device, or a dual-role OTG device.",
      "zhEx": "USB OTG 全速控制器既可作为 USB 主机、USB 从设备运行，也可作为双角色 OTG 器件工作。",
      "note": "由 ID 脚动态定主从（接地为主机、悬空为从机）；USB FS 须由 PLLQ 精确提供 48 MHz，纯从机未接 VBUS 脚时代码需关闭 VBUS 检测。"
    },
    {
      "word": "ULPI",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "UTMI+ Low Pin Interface",
      "zh": "UTMI+ 低引脚数接口（USB 高速 PHY 接口）",
      "enEx": "High-speed USB operation (480 Mbit/s) requires an external PHY connected to the USB OTG HS core via the 12-pin ULPI interface.",
      "zhEx": "实现 480 Mbit/s 高速 USB 传输需要通过 12 线 ULPI 接口将外部 PHY 芯片连接到 USB OTG HS 内核。",
      "note": "选型重坑：STM32F407 虽带 USB OTG HS，但片内仅集成全速 PHY！跑真 480 Mbps 高速 USB 须外挂 USB3300 等 PHY。"
    },
    {
      "word": "PHY",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Physical Layer Transceiver",
      "zh": "物理层收发器",
      "enEx": "The Ethernet MAC connects to an external 10/100 Mbit/s Ethernet PHY transceiver via the MII or RMII interface.",
      "zhEx": "以太网 MAC 通过 MII 或 RMII 接口连接到外部 10/100 Mbit/s 以太网物理层收发器（PHY）。",
      "note": "MCU 通常仅含数字层 MAC，模拟驱动靠外置 PHY（如 LAN8720）；网口不通时先查 PHY 的 50 MHz 参考时钟与复位时序。"
    },
    {
      "word": "MAC",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Media Access Control",
      "zh": "媒体访问控制层",
      "enEx": "The dedicated Ethernet MAC supports hardware IPv4/TCP/UDP checksum offload and transfers frames via a dedicated DMA engine.",
      "zhEx": "专用以太网 MAC 支持 IPv4/TCP/UDP 硬件校验和卸载，并通过独立 DMA 引擎搬运数据帧。",
      "note": "负责以太网成帧、CRC 校验与地址过滤；选型注意：F407/F417 才内置以太网 MAC，同系 F405/F415 无此模块，切勿选错芯片型号。"
    },
    {
      "word": "MII / RMII",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Media Independent Interface / Reduced Media Independent Interface",
      "zh": "媒体独立接口 / 精简媒体独立接口",
      "enEx": "The Ethernet peripheral supports both standard MII (25 MHz, 4-bit data) and RMII (50 MHz, 2-bit data) modes to reduce pin count.",
      "zhEx": "以太网外设同时支持标准 MII（25 MHz、4 位数据）与精简 RMII（50 MHz、2 位数据）模式以减少引脚占用。",
      "note": "实战首选 RMII，引脚从 MII 的 16 根减至 7 根；须在开以太网时钟前经 SYSCFG_PMC 选好 RMII，且 50 MHz 时钟同源。"
    },
    {
      "word": "MDIO / MDC",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Management Data Input/Output / Management Data Clock",
      "zh": "以太网 PHY 管理数据线 / 管理时钟线",
      "enEx": "The station management interface uses MDC and bidirectional MDIO to configure and monitor registers inside the external Ethernet PHY.",
      "zhEx": "站管理接口使用 MDC 时钟线和双向 MDIO 数据线来配置和监控外部以太网 PHY 内部寄存器。",
      "note": "专控以太网 PHY 的双线管理总线（≤2.5 MHz），用于读链路通断、协商速率与复位；原理图上 MDIO 必须外接 1.5~4.7 kΩ 上拉电阻。"
    },
    {
      "word": "PTP",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Precision Time Protocol",
      "zh": "精确时间协议（IEEE 1588）",
      "enEx": "The Ethernet MAC implements IEEE 1588v2 Precision Time Protocol (PTP) hardware timestamping for sub-microsecond clock synchronization.",
      "zhEx": "以太网 MAC 实现了 IEEE 1588v2 精确时间协议（PTP）硬件时间戳功能，可达成亚微秒级时钟同步。",
      "note": "工业以太网、电力保护和多轴运动控制中实现纳秒~亚微秒级节点对时的利器；借助 MAC 硬件捕获收发报文精准时刻，比软件 NTP 协议精度高出几个数量级。"
    },
    {
      "word": "DCMI",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Digital Camera Interface",
      "zh": "数字摄像头并行接口",
      "enEx": "The DCMI is a synchronous parallel interface able to capture 8-, 10-, 12-, or 14-bit image data streams from CMOS camera modules.",
      "zhEx": "DCMI 是一种同步并行接口，可从 CMOS 摄像头模组捕获 8、10、12 或 14 位宽度的图像数据流。",
      "note": "直连 OV2640/OV5640 等并行 DVP 摄像头（不支持 MIPI），配 DMA2 搬运帧数据；传感器配置需另接 I2C 并核对 PIXCLK 沿。"
    },
    {
      "word": "HSYNC / VSYNC",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Horizontal Synchronization / Vertical Synchronization",
      "zh": "行同步信号 / 场同步（帧同步）信号",
      "enEx": "Video frames are captured by the DCMI synchronized to the external HSYNC and VSYNC signals according to their configured polarity.",
      "zhEx": "DCMI 依据所配置的极性，与外部 HSYNC（行同步）和 VSYNC（场同步）信号同步捕获视频帧。",
      "note": "摄像头 DCMI 与并行 RGB 屏（LTDC）共有的核心同步信号；有效电平极性（HSPOL/VSPOL）配反会导致画面错位、花屏或无帧中断。"
    },
    {
      "word": "SDIO",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Secure Digital Input Output",
      "zh": "安全数字输入输出接口",
      "enEx": "The SDIO host interface supports SD memory cards, MMC, and SDIO cards in 1-bit, 4-bit, or 8-bit bus widths.",
      "zhEx": "SDIO 主机接口支持 1 位、4 位或 8 位总线宽度的 SD 存储卡、MMC 卡及 SDIO 外设卡。",
      "note": "读写 SD 卡远快于 SPI（4-bit 48 MHz）；CMD 与 D0~D3 须加 10~47 kΩ 上拉，且初始化认卡阶段时钟严禁超 400 kHz。"
    },
    {
      "word": "DFU",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Device Firmware Upgrade",
      "zh": "USB 设备固件升级协议",
      "enEx": "The built-in system bootloader supports firmware programming over USB OTG FS using the standard DFU class.",
      "zhEx": "芯片内置系统引导程序支持通过 USB OTG FS 接口以标准 DFU 设备类协议烧录固件。",
      "note": "免烧录器救砖神器：拉高 BOOT0、拉低 BOOT1 即可插 USB 直刷固件；STM32F4 进 USB DFU 必须焊外部 HSE 晶振，HSI 无法枚举。"
    },
    {
      "word": "ETM",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Embedded Trace Macrocell",
      "zh": "嵌入式实时指令跟踪宏单元",
      "enEx": "The Embedded Trace Macrocell (ETM) outputs real-time instruction execution trace through the TRACECLK and TRACED[0:3] pins.",
      "zhEx": "嵌入式跟踪宏单元（ETM）通过 TRACECLK 和 TRACED[0:3] 引脚实时输出指令执行轨迹。",
      "note": "相比 SWD 断点暂停，ETM 可全速实时回溯死机前指令流，定位偶发 HardFault 极强；但需预留 5 根专用 TRACE 引脚与高端仿真器。"
    },
    {
      "word": "SWJ-DP",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Serial Wire JTAG Debug Port",
      "zh": "串行线与 JTAG 复合调试端口",
      "enEx": "The Arm SWJ-DP combines a 5-pin JTAG port and a 2-pin Serial Wire Debug (SWD) interface shared on the same I/O pins.",
      "zhEx": "Arm SWJ-DP 将 5 线 JTAG 端口与 2 线串行线调试（SWD）接口复用在同一组 I/O 引脚上。",
      "note": "首选 2 线 SWD（PA13/PA14），可释放其余 3 个 JTAG 脚；切忌代码误把 PA13/PA14 配成普通 IO 锁死调试口。"
    },
    {
      "word": "LQFP",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Low-Profile Quad Flat Package",
      "zh": "薄型四侧引脚扁平封装",
      "enEx": "The STM32F407xx family is available in LQFP64, LQFP100, LQFP144, and LQFP176 packages with a 0.5 mm lead pitch.",
      "zhEx": "STM32F407xx 系列提供 0.5 mm 引脚间距的 LQFP64、LQFP100、LQFP144 及 LQFP176 封装。",
      "note": "打样与维修最友好的 MCU 封装：四侧外露 0.5 mm 鸥翼引脚，支持手工拖焊、肉眼检虚焊与示波器直接测量，缺点是占板面积大于 BGA。"
    },
    {
      "word": "UFBGA",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Ultra-Thin Fine-Pitch Ball Grid Array",
      "zh": "超薄细间距球栅阵列封装",
      "enEx": "The UFBGA176 package integrates 176 solder balls in a compact 10 × 10 mm body with a 0.65 mm pitch.",
      "zhEx": "UFBGA176 封装在紧凑的 10 × 10 mm 尺寸内集成了 176 个间距为 0.65 mm 的焊球。",
      "note": "高引脚数小体积板卡的常用选择，但无法手工烙铁焊接，必须采用 4 层及以上 PCB 扇出与贴片回流焊；设计阶段务必把调试口和关键测试点通过过孔引出到背面。"
    },
    {
      "word": "WLCSP",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Wafer-Level Chip Scale Package",
      "zh": "晶圆级芯片尺寸封装",
      "enEx": "The WLCSP90 package provides the smallest footprint with a 0.4 mm ball pitch directly mounted on the silicon die.",
      "zhEx": "WLCSP90 封装直接在硅裸片上植出 0.4 mm 间距焊球，提供极致微小的占板面积。",
      "note": "穿戴与微型飞控常用，几乎无塑封壳！对盘中孔 PCB 和抗弯折要求极高，裸露硅片甚至怕强光直射引发光电漏电，必要时须点黑胶遮光。"
    },
    {
      "word": "HBM / CDM",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Human-Body Model / Charged-Device Model",
      "zh": "人体静电模型 / 带电器件静电模型",
      "enEx": "Absolute maximum ESD ratings are characterized according to JESD22-A114 (HBM, ±2000 V) and JESD22-C101 (CDM, ±500 V).",
      "zhEx": "器件绝对最大静电放电耐压依据 JESD22-A114（HBM，±2000 V）与 JESD22-C101（CDM，±500 V）标准进行测试表征。",
      "note": "芯片级 ESD 仅保工厂产线贴装不击穿（人手/器件带电模型），绝不代表整机免防护！外露 USB/按键口仍须加 TVS 过系统级放电。"
    },
    {
      "word": "EMI / EMS / EMC",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Electromagnetic Interference / Electromagnetic Susceptibility / Electromagnetic Compatibility",
      "zh": "电磁干扰 / 电磁抗扰度 / 电磁兼容性",
      "enEx": "The datasheet specifies chip-level EMI emission levels and EMS immunity ratings to assist in meeting system-level EMC standards.",
      "zhEx": "数据手册列出了芯片级电磁干扰（EMI）发射水平与电磁抗扰度（EMS）等级，以协助达成系统级电磁兼容（EMC）标准。",
      "note": "EMI 是对外发射噪声，EMS 是抗外部干扰能力，EMC 统称两者达标；完整地平面、就近去耦与适度降低 GPIO 翻转速率是第一道防线。"
    },
    {
      "word": "LU",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "Latch-Up",
      "zh": "闩锁效应",
      "enEx": "Static latch-up (LU) tests are performed according to JESD78 class II to verify CMOS immunity against current injection.",
      "zhEx": "静态闩锁（LU）测试依据 JESD78 II 级标准执行，以验证 CMOS 电路抵抗注入电流引发闩锁的能力。",
      "note": "CMOS 致命隐患：引脚超压或过大注入电流会触发寄生可控硅导通，导致电源对地低阻短路且断电前无法自恢复，热插拔口须做限流钳位。"
    },
    {
      "word": "TBD",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "To Be Determined",
      "zh": "待定（尚未定稿）",
      "enEx": "In preliminary datasheets, certain electrical parameters may remain marked as TBD until full silicon characterization is completed.",
      "zhEx": "在预发布版数据手册中，部分电气参数在完成完整硅片特性表征前可能仍标注为 TBD。",
      "note": "手册出现 TBD 是预警信号：说明手里是早期预研版（Preliminary）文档！定版前务必去官网核对正式量产版手册与勘误表（Errata）。"
    },
    {
      "word": "ECOPACK",
      "pos": "缩写",
      "group": "缩写与符号",
      "full": "STMicroelectronics Eco-Friendly Package",
      "zh": "意法半导体环保无铅封装标准",
      "enEx": "All STM32F407xx devices are supplied in ECOPACK2 packages, ensuring RoHS compliance and halogen-free materials.",
      "zhEx": "所有 STM32F407xx 器件均采用 ECOPACK2 封装供货，确保符合 RoHS 环保标准且采用无卤素材料。",
      "note": "见于 ST 手册末尾订购信息与封装章节；ECOPACK2 代表无铅且无卤的绿色封装，关系到无铅回流焊炉温（峰值约 260 °C）与环保合规。"
    }
  ]
};
