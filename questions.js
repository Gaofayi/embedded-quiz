window.QUESTION_DATA = {
  "meta": {
    "version": "2.0.0",
    "title": "嵌入式/Linux驱动刷题册 v2.0",
    "updatedAt": "2026-12-25",
    "categories": [
      "C语言核心",
      "单片机与STM32/RTOS",
      "通信协议与总线"
    ]
  },
  "categories": [
    "C语言核心",
    "单片机与STM32/RTOS",
    "通信协议与总线"
  ],
  "questions": [
    {
      "id": "v2-c-vol-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "volatile",
        "const",
        "编译器优化",
        "外设寄存器"
      ],
      "question": "在 32 位嵌入式 C 开发中，某外设状态寄存器被声明为 `const volatile uint32_t *reg`。关于该声明中 `volatile` 与 `const` 的语义边界，下列判断正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`const` 承诺该寄存器值在运行期绝不变化，`volatile` 负责保证多线程读写原子性"
        },
        {
          "key": "B",
          "text": "`const` 与 `volatile` 语义互斥，编译器会忽略 `const` 并按普通读写寄存器处理"
        },
        {
          "key": "C",
          "text": "`const` 禁止当前代码通过 `reg` 写入，`volatile` 强制每次读取都直达内存地址"
        },
        {
          "key": "D",
          "text": "`volatile` 禁止编译器和 CPU 重排指令，从而彻底替代临界区关中断与内存屏障"
        }
      ],
      "answer": "C",
      "explanation": "外设状态寄存器（如 STM32F407 里 SPI2 的 `SR`、UART 的 `SR`）由硬件电路随时更新，但软件不应去写它。`const` 只是给编译器立规矩——禁止当前代码通过 `reg` 写入（误写直接编译报错），并不保证外部硬件不改值；`volatile` 则告知编译器每次读 `*reg` 都有外部副作用，必须老实生成 `LDR` 访存指令，不能在轮询循环里把值缓存在通用寄存器中。你在 Keil 工程打开 CMSIS 头文件 `core_cm4.h`，里面只读寄存器宏 `#define __I volatile const` 正是这套组合。\n\n常见误区拆解：A 错在把 `const` 当成“值恒定不变”，还误以为 `volatile` 能保证原子性；B 错在以为两者互斥，其实它们管的是软件可写性与外部可变性两个正交维度；D 错在夸大了 `volatile`——它只约束编译器优化，既挡不住 CPU 乱序（需要 DMB/DSB 屏障），也挡不住中断抢占。"
    },
    {
      "id": "v2-c-vol-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "volatile",
        "ISR",
        "读改写",
        "原子操作",
        "临界区"
      ],
      "question": "在 STM32F407 裸机工程中开启 `-O2` 优化，主循环与定时中断共享计数变量，代码简化如下：\n```c\nvolatile uint32_t g_rx_cnt = 0;\n\nvoid TIM2_IRQHandler(void) {\n    g_rx_cnt++;          // 中断每 1ms 触发一次\n}\n\nint main(void) {\n    while (1) {\n        if (g_rx_cnt > 0) {\n            process_one();\n            g_rx_cnt--;  // 主循环消费计数\n        }\n    }\n}\n```\n长时间运行后发现偶发“丢计数”（消费次数少于中断触发次数）。最根本的原因是？",
      "options": [
        {
          "key": "A",
          "text": "`uint32_t` 在 32 位 Cortex-M4 上单次访问不满足对齐要求，读写会被拆成两次"
        },
        {
          "key": "B",
          "text": "`g_rx_cnt--` 需经读-改-写三条指令，期间被中断打断会导致回写覆盖新值"
        },
        {
          "key": "C",
          "text": "`TIM2_IRQHandler` 内未加 `volatile` 强转，导致中断里的自增只写回局部栈帧"
        },
        {
          "key": "D",
          "text": "`volatile` 仅在 `-O0` 下抑制寄存器缓存，开启 `-O2` 后编译器仍会合并自减"
        }
      ],
      "answer": "B",
      "explanation": "ARM 是 Load/Store 架构，`g_rx_cnt--` 在汇编里并不是单条原子指令，而是拆成三步：\n```asm\nLDR  r0, [r1]    ; 读出 g_rx_cnt（比如 5）\n; <-- TIM2 中断恰在此时抢占，把内存改成 6\nSUBS r0, r0, #1  ; 主循环仍拿旧值 5 减 1 得 4\nSTR  r0, [r1]    ; 把 4 写回内存，中断加上的 1 直接蒸发\n```\n`volatile` 只能保证第一步真的去读内存、第三步真的写回内存，无法阻止三步中间被中断打断。这和你在智能天气时钟里用“DMA 中断释放二值信号量”而不是靠裸全局计数变量同步，是同一个道理——在裸机里必须用短临界区关中断（`__disable_irq()`）或 `LDREX/STREX` 原子指令，或者改成单生产单消费的无锁环形缓冲。\n\nD 错在把优化级别搞反了，`volatile` 正是在 `-O2/-O3` 下才显威力；C 错在变量定义处已带 `volatile` 且全局变量在 `.bss` 不在栈帧；A 错在自然对齐的 32 位变量单次 `LDR`/`STR` 本身是原子的，出问题的是“读-改-写”复合步骤。"
    },
    {
      "id": "v2-c-vol-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "volatile",
        "DMA",
        "D-Cache一致性",
        "内存对齐"
      ],
      "question": "在带 D-Cache 的 Cortex-M7（如 STM32H7）上，用 DMA 将 SPI 传感器数据搬运到 `volatile uint8_t rx_buf[64]`。DMA 传输完成中断已触发，且逻辑分析仪确认总线上数据正确，但 CPU 读取 `rx_buf` 拿到的仍是上次的旧值。最准确的根因与修法是？",
      "options": [
        {
          "key": "A",
          "text": "DMA 绕过内核直写 SRAM 而 D-Cache 仍命中旧缓存行，读取前须对该段做 Cache Invalidate"
        },
        {
          "key": "B",
          "text": "DMA 完成后未主动执行 Cache Clean 回写 SRAM，须在读取 `rx_buf` 之前把缓存数据刷回物理内存"
        },
        {
          "key": "C",
          "text": "DMA 传输速率高于总线时钟导致写缓冲未刷盘，只需在中断入口加 `volatile` 强制类型转换即可"
        },
        {
          "key": "D",
          "text": "SPI 与 DMA 共享 AHB 总线发生仲裁死锁，须将 `rx_buf` 声明为 `static` 并放进栈空间避免冲突"
        }
      ],
      "answer": "A",
      "explanation": "你在 STM32F407（Cortex-M4，无 D-Cache）上用 SPI2+DMA1 传数据不会踩这个坑，但换到 STM32H7（Cortex-M7）或 Linux Cortex-A 平台后这是顶级高频故障。`volatile` 只能强迫 CPU 发出 `LDR` 指令，但 `LDR` 会先查一级 D-Cache；DMA 是直接绕过 CPU 内核写物理 SRAM 的，如果 `rx_buf` 还在 D-Cache 里留着上次的缓存行，CPU 读到的就全是过期副本。接收方向（DMA 写 → CPU 读）必须在读取前把这段 32 字节对齐的区域做 **Cache Invalidate（无效化）**，强迫 CPU 丢弃旧缓存行再去读 SRAM，或者用 MPU 把 DMA 缓冲区配成 Non-Cacheable。\n\n最具迷惑性的是 B：它把方向彻底写反了。**Cache Clean** 是把 CPU 改脏的缓存刷回 SRAM，用于 **发送方向（CPU 写 → DMA 读）**；如果在 DMA 刚收完数据后执行 Clean，反而会把旧缓存刷回 SRAM，直接把 DMA 新收的数据给覆毁了。C 错在 `volatile` 管不到硬件 Cache；D 错在总线死锁根本不会触发完成中断，且 `static` 变量不在栈空间。"
    },
    {
      "id": "v2-c-sta-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "static",
        "链接属性",
        "作用域",
        "生命周期"
      ],
      "question": "关于 C 语言中 `static` 关键字分别修饰局部变量、全局变量和函数时的核心语义，下列描述完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "修饰全局变量或函数时将其改为内部链接，仅当前编译单元可见，避免跨文件符号冲突"
        },
        {
          "key": "B",
          "text": "修饰函数时会强制编译器将其内联展开，从而消除调用开销并隐藏函数地址符号"
        },
        {
          "key": "C",
          "text": "修饰局部变量时只延长生命周期到整个程序，同时也会将其作用域扩大为全文件可见"
        },
        {
          "key": "D",
          "text": "修饰局部变量时仍存放在函数栈帧中，只是退出函数后由编译器跳过弹栈回收流程"
        }
      ],
      "answer": "A",
      "explanation": "`static` 在 C 语言里干两件完全不同的事：修饰**局部变量**时，它改变的是**存储期与位置**——变量从栈帧搬进静态存储区（已初始化放 `.data`，未初始化或零初始化放 `.bss`），生命周期贯穿整个程序运行，但作用域依然锁死在函数块内；修饰**全局变量或函数**时，存储期本来就是全局的，`static` 改变的是**链接属性（内部链接）**，符号不对外导出。在你做裸机环境监测的驱动分层时，把 `aht20.c` 和 `bh1750.c` 各自的私有辅助函数（如 `calc_crc()`）都加上 `static`，就能避免链接时撞名报 `multiple definition`。\n\nC 错在作用域不会被扩大到全文件；D 错在静态局部变量压根不在栈上；B 把 `static` 和 `inline` 混为一谈，`static` 函数依然正常调用、也能被本文件内函数指针取地址。"
    },
    {
      "id": "v2-c-sta-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "static",
        "局部变量",
        "状态机",
        "初始化"
      ],
      "question": "在 STM32F103 裸机传感器监测中，用下面函数做连续失败计数，连续调用 3 次 `check_fail(1)`、`check_fail(0)`、`check_fail(1)` 后，3 次返回值依次为？\n```c\nuint8_t check_fail(uint8_t is_err) {\n    static uint8_t cnt = 0;\n    if (is_err) cnt++;\n    else cnt = 0;\n    return cnt;\n}\n```",
      "options": [
        {
          "key": "A",
          "text": "1, 0, 1"
        },
        {
          "key": "B",
          "text": "1, 0, 2"
        },
        {
          "key": "C",
          "text": "0, 0, 1"
        },
        {
          "key": "D",
          "text": "1, 1, 1"
        }
      ],
      "answer": "A",
      "explanation": "`static uint8_t cnt = 0;` 的初始化只在程序启动进入 `main` 之前（由启动文件清空 `.bss` 段）执行一次，之后每次进 `check_fail()` 都不会重新把 `cnt` 清零，而是保留上次留下的值。第 1 次传入 `1`：`cnt` 变为 1 并返回 1；第 2 次传入 `0`：走 `else` 分支把 `cnt` 显式清零返回 0；第 3 次传入 `1`：在 0 的基础上加 1 返回 1。这种“连续失败 N 次才触发告警、中间只要成功一次就清零”的逻辑，正是你在 STM32F103 环境监测里写 AHT20 异常降级机制的标准写法。\n\n选 B 是误以为 `else` 没生效或只累加不清零；选 D 是忘了清零分支或当成了普通自动变量（如果没写 `static`，三次结果也是 `1, 0, 1`，但连续两次传 `1` 时普通局部变量只会一直返回 `1` 而无法累计到 3 次告警！）；选 C 是把后缀 `cnt++` 的返回值和先自增再 `return cnt` 搞混了。"
    },
    {
      "id": "v2-c-sta-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "static",
        "头文件",
        "多文件编译",
        "链接"
      ],
      "question": "工程中有人把 `static uint32_t g_err_cnt = 0;` 写进了公共头文件 `sensor.h`，然后 `aht20.c` 和 `main.c` 都 `#include \"sensor.h\"`。`aht20.c` 每次读取失败都执行 `g_err_cnt++`，但 `main.c` 打印 `g_err_cnt` 始终为 0。最根本的原因是？",
      "options": [
        {
          "key": "A",
          "text": "`static` 变量默认具有只读保护属性，跨文件访问时修改操作会被链接器静默丢弃"
        },
        {
          "key": "B",
          "text": "`main.c` 未对 `g_err_cnt` 加 `volatile` 修饰，导致 `printf` 参数一直读取编译期常量 0"
        },
        {
          "key": "C",
          "text": "头文件展开后两个 `.c` 各自生成一份独立静态变量副本，彼此内存地址完全不同"
        },
        {
          "key": "D",
          "text": "两个 `.c` 包含同一头文件会触发重定义冲突，链接器只保留了 `main.c` 中的初始零值"
        }
      ],
      "answer": "C",
      "explanation": "预处理阶段 `#include` 只是机械文本复制，因此 `aht20.c` 和 `main.c` 各自都拿到了一句 `static uint32_t g_err_cnt = 0;`。由于 `static` 赋予变量内部链接属性，链接器不会报重复定义错误，而是在 `.bss` 段里悄悄分配了**两块完全独立的 4 字节内存**！结果 `aht20.c` 拼命递增自己的那份，`main.c` 盯着自己永远是 0 的那份发呆，既不报错也不警告，是新手写多模块 STM32 驱动最隐蔽的坑之一。正确做法是在 `sensor.h` 中只写 `extern uint32_t g_err_cnt;`（或提供 getter 函数），只在唯一的 `.c` 文件里定义一次。\n\nA 错在 `static` 不代表只读；D 错在内部链接符号压根不会触发链接冲突；B 看似很像优化坑，但即便加了 `volatile` 甚至 `-O0` 调试，只要在 Keil Watch 窗口看两个文件里 `&g_err_cnt` 的地址，就会发现地址根本不一样。"
    },
    {
      "id": "v2-c-cst-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "const",
        "常量指针",
        "指针常量",
        "语法辨析"
      ],
      "question": "已知 `uint8_t a = 1, b = 2;`，下面四个指针声明及其后续操作中，能够顺利通过标准 C 编译的是？",
      "options": [
        {
          "key": "A",
          "text": "`const uint8_t *p = &a; *p = 3;`"
        },
        {
          "key": "B",
          "text": "`const uint8_t *p = &a; p = &b;`"
        },
        {
          "key": "C",
          "text": "`uint8_t * const p = &a; p = &b;`"
        },
        {
          "key": "D",
          "text": "`uint8_t const * const p = &a; *p = 3;`"
        }
      ],
      "answer": "B",
      "explanation": "判断 `const` 修饰谁，看它紧挨在 `*` 的左边还是右边（从右往左读声明）：`const` 在 `*` 左边（`const uint8_t *p` 或 `uint8_t const *p`）修饰的是**指向的数据**，不能改 `*p`，但指针 `p` 本身可以改指向 `&b`，所以 C 合法、A 报错；`const` 在 `*` 右边（`uint8_t * const p`）修饰的是**指针变量本身**，不能改 `p = &b`，但能改 `*p`，所以 B 报错；两边都有 `const`（D）则指针和数据都不可改。你在写 ST7789 驱动函数 `void lcd_draw_bitmap(const uint16_t *buf, uint32_t len)` 时，形参就是用 C 这种形式：允许函数内部 `buf++` 遍历像素，同时保证绝不意外篡改调用者的图片数据。"
    },
    {
      "id": "v2-c-cst-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "const",
        "rodata",
        "Flash",
        "HardFault",
        "UB"
      ],
      "question": "在 STM32F407 工程中定义全局常量 `const uint32_t g_ver = 0x0102;`。某处代码强行去掉 `const` 属性并写入：`*(uint32_t *)&g_ver = 0x0200;`。运行到该语句时最可能发生的现象及原因是？",
      "options": [
        {
          "key": "A",
          "text": "`g_ver` 在 `.rodata` 只读 Flash，强写将触发总线异常或 HardFault"
        },
        {
          "key": "B",
          "text": "编译阶段就会直接拦截报错，因标准 C 禁止通过强转去除 `const` 修饰并写入"
        },
        {
          "key": "C",
          "text": "写入会正常成功并改写 Flash 默认值，单片机掉电上电后读到的依然为 `0x0200`"
        },
        {
          "key": "D",
          "text": "运行期硬件会自动把 `g_ver` 从 Flash 拷贝到 SRAM 再修改，仅多一次拷贝开销"
        }
      ],
      "answer": "A",
      "explanation": "C 语言的显式强转可以骗过编译器检查，但在底层硬件上骗不过总线。带 `const` 的全局变量会被链接脚本放进 `.rodata` 段，在 STM32F407 上 `.rodata` 直接位于 `0x08000000` 开头的内部 Flash 地址空间。NOR Flash 不能像 SRAM 那样直接用一条 `STR` 指令覆盖写入（必须走解锁、按扇区擦除、编程控制器序列，正如你写 64KB Bootloader 串口升级时那样），CPU 对只读 Flash 地址执行写操作会直接触发 BusFault（若未单独使能则升级为 HardFault），即便在 PC Linux 上也会触发 `SIGSEGV` 段错误。此外从 C 标准语义讲，修改原始定义为 `const` 的对象本身就属于未定义行为（UB）。\n\nB 错在显式强转能过编译；C 错在普通 `STR` 指令写不动 Flash；D 错在硬件不会替你做写时复制到 SRAM。"
    },
    {
      "id": "v2-c-cst-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "const",
        "Flash",
        "SRAM",
        "内存布局",
        "ST7789"
      ],
      "question": "在 STM32F407（512KB Flash / 192KB SRAM）驱动 ST7789 屏幕时，工程引入了一张 80KB 的中文点阵字库数组 `uint8_t font_lib[81920] = { ... };`。相比加上 `const` 修饰，漏写 `const` 会直接带来什么后果？",
      "options": [
        {
          "key": "A",
          "text": "字库只放进 SRAM 而不占 Flash，导致单片机掉电重启后字库数据全部丢失"
        },
        {
          "key": "B",
          "text": "只要函数里没修改该数组，编译器就会自动将其迁入 `.rodata`，漏写 `const` 无影响"
        },
        {
          "key": "C",
          "text": "字库进 `.bss` 段，虽然不占用 Flash 空间，但会在上电初始化时被启动代码全部清零"
        },
        {
          "key": "D",
          "text": "字库进 `.data` 段，既占 80KB Flash 存初值又占 80KB SRAM，且延长启动拷贝时间"
        }
      ],
      "answer": "D",
      "explanation": "有初值的非 `const` 全局数组归入 `.data` 段。因为 SRAM 掉电数据会丢，所以它的 80KB 初始内容必须先烧录在 Flash 里保存，上电后由启动文件（`startup_stm32f407xx.s` / `__main`）把这 80KB 搬运到 SRAM 里才能供程序读写——结果 **Flash 和 SRAM 被双倍吃掉各 80KB**，不仅白白浪费了近一半宝贵内存，还拖慢了开机到进 `main()` 的时间。加上 `const` 后数组归入 `.rodata` 段，只占一份 Flash，CPU 直接按 Flash 地址就地读取（XIP），0 字节 SRAM 占用，查看编译产出的 `.map` 文件就能一眼看到区别。\n\nA 错在初始值不可能凭空出现在 SRAM，仍要占 Flash；C 错在 `.bss` 只存放未初始化或全零全局变量；B 错在非静态全局符号可能被外部修改，编译器不会擅自把它移到只读段。"
    },
    {
      "id": "v2-c-ptr-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "指针运算",
        "步长",
        "void指针"
      ],
      "question": "在 32 位嵌入式平台下，关于指针算术运算规则，下列说法完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`void *p` 在标准 C 中支持 `p++` 操作，默认按 1 字节步长向前移动地址"
        },
        {
          "key": "B",
          "text": "指向同一数组元素的两个同类型指针相减，结果是两元素之间的下标差值（元素个数）"
        },
        {
          "key": "C",
          "text": "`uint16_t *p` 执行 `p += 2` 后，其内存地址值在任何平台上都固定增加 2 字节"
        },
        {
          "key": "D",
          "text": "任意两个指针都可以直接相加或相减，结果均为两地址之间相差的字节数"
        }
      ],
      "answer": "B",
      "explanation": "指针加减整数 `p + n` 的底层地址偏移量是 `n * sizeof(*p)`，同理，指向同一数组的两个同类型指针 `p2 - p1` 得到的是 `(地址差) / sizeof(*p)`，即元素个数（类型为 `ptrdiff_t`）。这在解析 ESP32 返回的 HTTP 报文或计算环形缓冲剩余元素时非常实用，直接相减就能拿到元素数量而不用手除 `sizeof`。\n\nD 有两个错：指针相加在 B 里根本非法（两个门牌号相加无意义），且相减结果是元素个数不是字节数；A 是经典 GCC 扩展坑——GCC 允许 `void *` 按 1 字节算术，但 **ISO 标准 C 禁止对 `void *` 做加减运算**，跨到 Keil/IAR 严格模式会报错，应强转 `uint8_t *`；C 错在 `uint16_t` 占 2 字节，`p += 2` 地址增加 `2 * 2 = 4` 字节。"
    },
    {
      "id": "v2-c-ptr-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "指针运算",
        "数组地址",
        "强转",
        "代码推演"
      ],
      "question": "在 32 位小端平台（如 STM32F4）上运行下面代码，输出的两个整数依次是？\n```c\nuint32_t a[4] = {10, 20, 30, 40};\nuint32_t *p1 = (uint32_t *)(&a + 1);\nuint32_t *p2 = (uint32_t *)((uint8_t *)a + 4);\nprintf(\"%u, %u\", *(p1 - 1), *p2);\n```",
      "options": [
        {
          "key": "A",
          "text": "40, 20"
        },
        {
          "key": "B",
          "text": "10, 20"
        },
        {
          "key": "C",
          "text": "40, 10"
        },
        {
          "key": "D",
          "text": "20, 30"
        }
      ],
      "answer": "A",
      "explanation": "这道题是大厂嵌入式笔试的常青树，核心在于分清**指针类型决定步长**：`&a` 的类型是 `uint32_t (*)[4]`（指向整个 16 字节数组），所以 `&a + 1` 直接跨过整个数组指向 `a[3]` 之后的下一个地址；把它强转为 `uint32_t *` 赋给 `p1` 后，`p1 - 1` 的步长变回 4 字节，正好退回到 `a[3]`，故 `*(p1 - 1) == 40`。第二行把 `a` 先转成 `uint8_t *`（步长 1 字节），`+ 4` 正好前进 4 字节，恰好落在 `a[1]` 的首地址上，强转回 `uint32_t *` 解引用得到 `20`。\n\n选 B 是把 `&a + 1` 当成了 `a + 1`（只进了 4 字节，退 1 又回到 `a[0]`）；选 C 是误以为 `+ 4` 只偏移了 4 个比特；选 D 是误把 `((uint8_t *)a + 4)` 当成加了 4 个 `uint32_t`。"
    },
    {
      "id": "v2-c-ptr-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "指针运算",
        "结构体步长",
        "协议解析",
        "越界"
      ],
      "question": "在 Bootloader 串口升级中，收到一帧数据存入 `uint8_t rx_buf[128]`，帧头结构体 `frame_hdr_t` 大小为 8 字节，紧跟其后是负载数据。下面哪段代码能正确取得负载首地址 `payload`？\n```c\nframe_hdr_t *hdr = (frame_hdr_t *)rx_buf;\n```",
      "options": [
        {
          "key": "A",
          "text": "`uint8_t *payload = (uint8_t *)(hdr + 1);`"
        },
        {
          "key": "B",
          "text": "`uint8_t *payload = (uint8_t *)(hdr + sizeof(frame_hdr_t));`"
        },
        {
          "key": "C",
          "text": "`uint8_t *payload = (uint8_t *)hdr + 1;`"
        },
        {
          "key": "D",
          "text": "`uint8_t *payload = (uint8_t *)(&hdr + 1);`"
        }
      ],
      "answer": "A",
      "explanation": "指针加法按指向类型的大小缩放：`hdr` 的类型是 `frame_hdr_t *`，所以 `hdr + 1` 的底层地址正好前进 `1 * sizeof(frame_hdr_t) = 8` 字节，精准落在帧头之后的第一个负载字节上（等价于 `rx_buf + sizeof(frame_hdr_t)`）。你在实现天气时钟的 Bootloader 自定义协议帧解析时，这类指针偏移差一个括号或类型就会直接错位读到垃圾数据。\n\nB 是最常见的惨痛 Bug：`hdr + 8` 会前进 `8 * 8 = 64` 字节，直接把负载前面 56 字节全跳过甚至越界；D 对指针变量自身取地址 `&hdr`，指向的是当前函数的栈空间而不是 `rx_buf`；D 先强转成 `uint8_t *` 再 `+ 1`，只前进了 1 个字节。"
    },
    {
      "id": "v2-c-arr-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "数组退化",
        "sizeof",
        "取地址"
      ],
      "question": "在标准 C 语言中，数组名在大多数表达式里会隐式退化（decay）为指向首元素的指针。下列哪种语境下数组名 `arr` **不会**发生退化？",
      "options": [
        {
          "key": "A",
          "text": "作为实参直接传递给形参声明为 `int buf[16]` 的函数时"
        },
        {
          "key": "B",
          "text": "作为一元运算符 `sizeof(arr)` 或取地址 `&arr` 的操作数时"
        },
        {
          "key": "C",
          "text": "作为算术运算 `arr + 1` 或下标运算 `arr[2]` 的操作数时"
        },
        {
          "key": "D",
          "text": "作为三目运算符 `cond ? arr : other_arr` 的分支结果时"
        }
      ],
      "answer": "B",
      "explanation": "记住 C 语言数组名不退化的完整清单就能秒杀一大批笔试题：只有三种情况不退化——① 作为 `sizeof` 的操作数（求整个数组总字节数）；② 作为一元 `&` 的操作数（得到指向整个数组的指针 `T (*)[N]`）；③ 字符串字面量用来初始化字符数组时（如 `char s[] = \"AT\"`）。\n\n其他场合全部退化：A 是最容易上当的选项——即便函数形参明晃晃写成 `int buf[16]`，编译器仍会将其完全等价地改写为 `int *buf`，实参依然退化为指针；C 和 D 里的 `arr` 也都会退化为首元素指针参与运算。"
    },
    {
      "id": "v2-c-arr-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "数组退化",
        "sizeof",
        "函数传参",
        "代码推演"
      ],
      "question": "在 32 位 ARM（STM32）平台上运行下面代码，两次 `printf` 输出的数值依次是？\n```c\nvoid dump_size(uint8_t buf[64]) {\n    printf(\"%u \", (unsigned)sizeof(buf));\n}\n\nvoid test(void) {\n    uint8_t tx[64] = {0};\n    dump_size(tx);\n    printf(\"%u\", (unsigned)(sizeof(tx) + sizeof(&tx)));\n}\n```",
      "options": [
        {
          "key": "A",
          "text": "64 68"
        },
        {
          "key": "B",
          "text": "64 128"
        },
        {
          "key": "C",
          "text": "4 128"
        },
        {
          "key": "D",
          "text": "4 68"
        }
      ],
      "answer": "D",
      "explanation": "进入 `dump_size` 后，形参 `uint8_t buf[64]` 在编译期就被当作 `uint8_t *buf` 处理，括号里的 `64` 只起注释作用不改变类型，因此在 32 位 ARM 上 `sizeof(buf)` 等于一个指针的大小 **4**。回到 `test` 中，`tx` 是本作用域内真正的数组，`sizeof(tx)` 不退化，值为 **64**；而 `&tx` 是一个数组指针（`uint8_t (*)[64]`），只要是指针在 32 位系统上就占 **4** 字节，所以 `64 + 4 = 68`。\n\n选 A/B 的人中了 `buf[64]` 写法的障眼法；选 C 是误把 `sizeof(&tx)` 当成了整个数组的大小 64（要记住 `&tx` 是指针，只有 `*(&tx)` 才是整个数组）。"
    },
    {
      "id": "v2-c-arr-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "数组退化",
        "SPI",
        "DMA",
        "ST7789",
        "工程踩坑"
      ],
      "question": "你在 STM32F407 上封装了一个刷屏行缓冲发送函数，调用后发现 ST7789 每次只刷出最左边 2 个像素点就结束了：\n```c\nvoid lcd_flush_line(uint16_t line[240]) {\n    HAL_SPI_Transmit_DMA(&hspi2, (uint8_t *)line, sizeof(line));\n}\n```\n导致该 Bug 的直接原因及正确修法是？",
      "options": [
        {
          "key": "A",
          "text": "DMA 的 `NDTR` 寄存器不支持偶数长度传输，240 像素必须拆分为 256 字节对齐发送"
        },
        {
          "key": "B",
          "text": "SPI2 数据宽度为 16 位而 DMA 按 8 位搬运，把 `sizeof(line)` 改为 `sizeof(line) * 2` 即可"
        },
        {
          "key": "C",
          "text": "局部形参数组在函数返回后栈帧被销毁，导致 DMA 还没发完前 2 个像素就被覆盖"
        },
        {
          "key": "D",
          "text": "形参 `line` 退化为指针使 `sizeof(line)` 仅为 4 字节，须显式传入长度参数或元素个数"
        }
      ],
      "answer": "D",
      "explanation": "这是嵌入式外设驱动封装里最典型的 `sizeof` 退化事故：`uint16_t line[240]` 作为函数形参时早已退化为 `uint16_t *line`，在 32 位 STM32 上 `sizeof(line)` 永远等于 **4**，传给 `HAL_SPI_Transmit_DMA` 后 DMA 只搬了 4 字节——对于 RGB565（每像素 2 字节）来说正好就是 **2 个像素**！修法很简单：C 函数接收数组必须配套传长度，写成 `void lcd_flush_line(const uint16_t *line, uint16_t pixel_cnt)`，再按 `pixel_cnt * sizeof(uint16_t)`（或半字模式下传 `pixel_cnt`）交给 DMA。\n\nB 错在乘 2 也只有 8 字节；C 非常有迷惑性——如果是调用者把**栈上局部数组**传给异步 DMA 确实会出脏数据，但那表现为花屏乱码而不是精准固定只刷 2 个像素，且形参本身不拷贝数组；A 错在 `NDTR` 上限是 65535（你在 240×320=76800 整屏刷新时才需要分块），单行 240 像素远未超限。"
    },
    {
      "id": "v2-c-p2d-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "指针数组",
        "数组指针",
        "运算符优先级",
        "sizeof"
      ],
      "question": "在 32 位系统中，对于声明 `int *a[4];` 和 `int (*b)[4];`，关于二者类型与 `sizeof` 大小的对比，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`a` 是含 4 个 `int*` 元素的数组（16 字节），`b` 是指向 `int[4]` 的指针（4 字节）"
        },
        {
          "key": "B",
          "text": "`a` 与 `b` 都表示二维指针，只是括号位置不同，在 32 位系统下均占 16 字节"
        },
        {
          "key": "C",
          "text": "`a` 占 16 字节、`b` 占 4 字节，且 `b + 1` 与 `a + 1` 移动的内存地址字节数相同"
        },
        {
          "key": "D",
          "text": "`a` 是指向 4 元素数组的指针（4 字节），`b` 是含 4 个指针的数组（16 字节）"
        }
      ],
      "answer": "A",
      "explanation": "由于 `[]` 的优先级高于 `*`：`int *a[4]` 中 `a` 先和 `[4]` 结合，说明 `a` 是一个长度为 4 的数组，每个元素类型是 `int *`，32 位下占 `4 * 4 = 16` 字节，称为**指针数组**（比如保存 4 条不同 AT 指令字符串的首地址 `const char *at_cmds[4]`）；而 `int (*b)[4]` 用括号强迫 `b` 先和 `*` 结合，说明 `b` 是一个**指针**（占 4 字节），指向一整行 `int[4]`，称为**数组指针**。\n\nD 把两者彻底说反；B 无视括号对语法树的改变；D 后半句是高发陷阱：`a` 退化为 `int **`，`a + 1` 移动 4 字节（一个指针），而 `b` 指向整个 `int[4]`，`b + 1` 移动的是 `4 * 4 = 16` 字节！"
    },
    {
      "id": "v2-c-p2d-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "二维数组",
        "指针运算",
        "地址偏移",
        "代码推演"
      ],
      "question": "已知 `uint8_t mat[3][4];` 的首地址为 `0x20001000`。那么表达式 `mat + 1`、`*(mat + 1) + 2`、`&mat + 1` 对应的内存地址依次是？",
      "options": [
        {
          "key": "A",
          "text": "`0x20001003`, `0x20001005`, `0x2000100C`"
        },
        {
          "key": "B",
          "text": "`0x20001004`, `0x20001006`, `0x2000100C`"
        },
        {
          "key": "C",
          "text": "`0x20001001`, `0x20001003`, `0x20001004`"
        },
        {
          "key": "D",
          "text": "`0x20001004`, `0x20001008`, `0x2000100C`"
        }
      ],
      "answer": "B",
      "explanation": "把二维数组看成“元素是一维数组 `uint8_t[4]` 的一维数组”，一切迎刃而解：\n1. `mat` 退化为行指针 `uint8_t (*)[4]`，步长是一整行 4 字节，因此 `mat + 1` = `0x20001000 + 4` = `0x20001004`；\n2. `*(mat + 1)` 等价于 `mat[1]`（第 1 行数组名），参与 `+ 2` 时退化为列元素指针 `uint8_t *`，步长 1 字节，因此 `*(mat + 1) + 2` = `0x20001004 + 2` = `0x20001006`（即 `&mat[1][2]`）；\n3. `&mat` 的类型是 `uint8_t (*)[3][4]`，步长是整个二维数组 `3 * 4 = 12`（`0x0C`）字节，所以 `&mat + 1` = `0x2000100C`。\n\nC 把行指针当成了字节指针；D 误把 `*(mat + 1) + 2` 仍按行步长算（多加了 4 而不是 2）；A 把行数 3 当成了每行字节数。"
    },
    {
      "id": "v2-c-p2d-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "二维数组",
        "二级指针",
        "HardFault",
        "内存布局"
      ],
      "question": "在 LCD 显存渲染中定义 `uint16_t tile[16][32];`，有人把绘图函数形参写成 `void draw(uint16_t **p)`，并在调用处强转 `draw((uint16_t **)tile)`。执行 `p[1][0]` 时直接触发 HardFault，根本原因是？",
      "options": [
        {
          "key": "A",
          "text": "C 语言规定二维数组各行在栈上不连续分布，强转丢失了行尾哨兵导致越界访问"
        },
        {
          "key": "B",
          "text": "16 位像素数组不能转换成 32 位二级指针，强转后编译器会按 4 字节截断所有像素"
        },
        {
          "key": "C",
          "text": "二维数组在内存中是连续平铺的像素值，按 `uint16_t **` 解引用会把像素数据误当指针地址"
        },
        {
          "key": "D",
          "text": "`tile` 的第一维大小 16 未传入函数，导致运行期无法计算 `p[1]` 所需的行偏移量"
        }
      ],
      "answer": "C",
      "explanation": "这是笔试和实战都极高频的致命混淆：**二维数组不是二级指针**！`uint16_t tile[16][32]` 在内存里是连续平铺的 `16 * 32 * 2 = 1024` 字节纯像素数据，根本不存在“存放各行首地址的指针表”。但函数里对 `uint16_t **p` 执行 `p[1][0]` 时，CPU 会先从 `tile` 偏移 4 字节处读出 4 字节（其实是 `tile[0][2]` 和 `tile[0][3]` 的 RGB565 颜色值！），再把这个莫名其妙的数值当成合法内存地址去二次解引用，瞬间触发总线访问非法地址导致 HardFault。正确形参应写为数组指针 `void draw(uint16_t (*p)[32], uint16_t rows)` 或退化成一维 `uint16_t *p` 手动算 `p[r * cols + c]`。\n\nA 错在二维数组内存恰恰是严格按行连续平铺的；B 错在崩溃根源不是截断而是二次间接寻址；D 看似沾边，但即便传入 `rows`，`uint16_t **` 的寻址方式依然是错的。"
    },
    {
      "id": "v2-c-fnp-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "函数指针",
        "复杂声明",
        "typedef"
      ],
      "question": "面对标准库及驱动中常见的声明 `void (*tbl[4])(uint8_t);`，用“从标识符出发、先右后左”规则解析，`tbl` 的准确类型是？",
      "options": [
        {
          "key": "A",
          "text": "一个返回 `void *` 的函数，参数为长度为 4 的 `uint8_t` 数组"
        },
        {
          "key": "B",
          "text": "一个含 4 个元素的数组，每个元素都是指向 `void(uint8_t)` 函数的指针"
        },
        {
          "key": "C",
          "text": "一个指向 4 元素指针数组的指针，该数组元素为 `uint8_t` 回调函数"
        },
        {
          "key": "D",
          "text": "一个函数指针，指向接收 4 个 `uint8_t` 数组并返回 `void` 的函数"
        }
      ],
      "answer": "B",
      "explanation": "按右左法则拆解：从名字 `tbl` 出发，向右先遇到 `[4]`，确定 `tbl` 是一个含 4 个元素的数组；向左遇到 `*`，说明数组元素是指针；跳出括号向右遇到 `(uint8_t)`，说明指针指向接收 `uint8_t` 参数的函数；最左是 `void`，即函数返回 `void`。这就是嵌入式开发最常用的**函数指针数组**（跳转表），比如你的天气时钟 UI 三页状态机，完全可以用 `static void (* const page_handlers[3])(uint8_t evt)` 替代冗长的 `switch-case`。工程上建议配合 `typedef void (*page_fn_t)(uint8_t);` 再写 `page_fn_t tbl[4];`，可读性瞬间拉满。"
    },
    {
      "id": "v2-c-fnp-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "函数指针",
        "Bootloader",
        "向量表",
        "Thumb",
        "STM32"
      ],
      "question": "在 STM32F407 的 64KB Bootloader 向 `0x08010000` 处的 APP 跳转时，写出如下代码：\n```c\ntypedef void (*app_entry_t)(void);\nstatic app_entry_t s_jump_app;\n\nuint32_t reset_handler = *(volatile uint32_t *)(0x08010000U + 4U);\ns_jump_app = (app_entry_t)reset_handler;\ns_jump_app();\n```\n关于 `0x08010000U + 4U` 及 `reset_handler` 的特征，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`+4` 取出的是 APP 初始主栈顶 MSP，其最低位必须为 0 以满足 8 字节栈对齐"
        },
        {
          "key": "B",
          "text": "`+4` 取出的是 APP 复位向量地址，Cortex-M 要求其 bit0 为 1 以标识 Thumb 指令集"
        },
        {
          "key": "C",
          "text": "`0x08010000` 存放的是 `main()` 入口地址，`+4` 是为了跳过前 4 字节的固件 CRC 头"
        },
        {
          "key": "D",
          "text": "调用 `s_jump_app()` 前必须把 `reset_handler` 的 bit0 清零，否则 `BX` 指令会跳偏 1 字节"
        }
      ],
      "answer": "B",
      "explanation": "这正是你简历中 STM32F407 Bootloader 升级项目的底层核心！Cortex-M 向量表前两个 32 位字是硬件写死的：偏移 `0x00`（`0x08010000`）存放 APP 的初始 **MSP 栈顶指针**，偏移 `0x04`（`0x08010004`）才存放 **`Reset_Handler` 入口地址**。Cortex-M 只支持 Thumb/Thumb-2 指令集，执行函数指针跳转（`BLX`/`BX`）时，CPU 硬件规定目标地址的 **bit0 必须为 1**（实际取指时硬件会自动清掉 bit0 按偶地址取指）；如果 bit0 为 0，CPU 会误以为你要切到不支持的 ARM 指令态，立刻触发 **UsageFault（INVSTATE）** 并升级为 HardFault！另外注意这里特意用静态全局变量 `s_jump_app` 保存入口地址——切完 MSP 后若入口地址在旧栈局部变量里，一读就踩空，正是你用 pyOCD + 反汇编亲手定位修掉的那个经典 Bug。\n\nA 把偏移 0 和偏移 4 搞反了；C 错在先跳 `Reset_Handler` 做 `.data/.bss` 初始化再进 `main`；D 正好与 Cortex-M 规则相反，清零 bit0 必崩。"
    },
    {
      "id": "v2-c-fnp-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "函数指针",
        "驱动分层",
        "回调",
        "AHT20",
        "BH1750"
      ],
      "question": "在 STM32F103 裸机环境监测系统中，把 I2C 读写原语抽象成结构体 `typedef struct { int (*write)(uint8_t dev, const uint8_t *buf, uint16_t len); int (*read)(uint8_t dev, uint8_t *buf, uint16_t len); } i2c_ops_t;` 并注入 AHT20 和 BH1750 器件驱动。相比器件层直接调用 `HAL_I2C_Master_Transmit`，下列评价最准确的是？",
      "options": [
        {
          "key": "A",
          "text": "结构体里存放函数指针会把驱动代码复制到 SRAM 执行，从而显著提升 I2C 通信速率"
        },
        {
          "key": "B",
          "text": "使用函数指针后 AHT20 和 BH1750 可以同时占用同一条 I2C 总线并行收发，无需互斥"
        },
        {
          "key": "C",
          "text": "器件驱动与底层硬件解耦，可无缝切换软件模拟 I2C/硬件 I2C/单元测试桩，但调用前须判空"
        },
        {
          "key": "D",
          "text": "函数指针调用比直接调用更快，因为编译器总能自动内联通过结构体传递的回调"
        }
      ],
      "answer": "C",
      "explanation": "这就是你简历里“驱动层与应用层分离，AHT20 和 BH1750 共用同一套总线接口”的 C 语言面向对象（多态）精髓——也是 Linux 内核 `file_operations`、`i2c_algorithm` 的核心写法。器件层只关心自己的命令字和数据换算，底层换硬件 I2C、软件模拟 I2C 甚至在 PC 上灌假数据跑异常降级单元测试，器件层一行代码都不用改。唯一要留神的工程红线是：**注册或调用函数指针前必须检查 `ops && ops->read`**，否则漏注册时跳 `0x00000000` 会直接触发 HardFault。\n\nD 错在间接跳转通常无法内联，会多极少量指令开销（对 100kHz/400kHz 的 I2C 可忽略）；A 错在结构体只存 4 字节函数地址，代码仍在 Flash 中；B 错在物理总线仍是半双工共享资源，多任务下仍需互斥锁保护。"
    },
    {
      "id": "v2-c-aln-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "字节对齐",
        "结构体",
        "pragma pack"
      ],
      "question": "关于 C 语言结构体内存对齐规则（在默认对齐或 `#pragma pack(N)` 约束下），下列叙述有误的是？",
      "options": [
        {
          "key": "A",
          "text": "每个成员的偏移量必须是 `min(自身大小, N)` 的整数倍，不足时在其前面填充字节"
        },
        {
          "key": "B",
          "text": "当结构体嵌套另一个结构体时，内层结构体整体按其自身的总大小来计算起始对齐"
        },
        {
          "key": "C",
          "text": "结构体总大小必须是所有成员有效对齐数中最大值的整数倍，不足则在尾部补齐"
        },
        {
          "key": "D",
          "text": "把同类型或大对齐成员集中靠前摆放，通常可以在不破坏对齐的前提下缩小总字节数"
        }
      ],
      "answer": "B",
      "explanation": "选 B（本题找错误项）。嵌套结构体并不是按它的“总大小”对齐，而是按**内层结构体内部最大成员的有效对齐数**来对齐！举个例子：内层结构体含 5 个 `uint8_t`（总大小 5 字节，最大成员对齐数为 1），外层放一个 `uint8_t` 后紧跟这个内层结构体，它的偏移就是 1 而不是 5 或 8；再如内层含 1 个 `uint32_t` 和 1 个 `uint8_t`（总大小 8 字节，最大成员对齐数为 4），外层只需按 4 字节对齐而不是 8 字节对齐。\n\nA、C、D 均完全正确：尤其 D 是嵌入式省 RAM 的实战技巧——按成员大小从大到小排列（`uint32_t` → `uint16_t` → `uint8_t`），既省空间又保持硬件自然对齐。"
    },
    {
      "id": "v2-c-aln-2",
      "category": "C语言核心",
      "type": "text",
      "difficulty": 2,
      "tags": [
        "字节对齐",
        "sizeof",
        "计算推演"
      ],
      "question": "在 32 位 ARM 平台（默认自然对齐，无 `#pragma pack`）下，计算下面结构体的 `sizeof(struct sensor_pkt)` 为多少字节？（直接填数字）\n```c\nstruct sensor_pkt {\n    uint8_t  id;\n    uint32_t ts;\n    uint16_t temp;\n    uint8_t  crc;\n};\n```",
      "options": [],
      "answer": [
        "12",
        "12字节",
        "12B",
        "12 bytes"
      ],
      "explanation": "逐成员手算偏移量：\n- `id`（1B）：偏移 `0`；\n- `ts`（4B，需 4 字节对齐）：偏移 `1~3` 填充 3 字节，`ts` 占 `4~7`；\n- `temp`（2B，需 2 字节对齐）：偏移 `8` 恰好是 2 的倍数，占 `8~9`；\n- `crc`（1B）：占 `10`；\n此时已用到 11 字节（`0~10`）。结构体最大成员对齐数为 4，尾部必须补齐到 4 的整数倍（补 1 字节在偏移 `11`），最终总大小为 **12 字节**。注意如果把 `id` 挪到 `temp` 后面与 `crc` 挨着（`ts, temp, id, crc`），总大小立刻从 12 字节压到 **8 字节**，零填充浪费！"
    },
    {
      "id": "v2-c-aln-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "字节对齐",
        "packed",
        "非对齐访问",
        "HardFault",
        "Bootloader"
      ],
      "question": "在 Bootloader 串口升级协议中，你定义了紧凑帧头：\n```c\ntypedef struct __attribute__((packed)) {\n    uint8_t  sof;\n    uint32_t crc;\n} boot_hdr_t;\n```\n随后有同事把 `&hdr->crc` 传给需要 `const uint32_t *` 参数的校验函数。在 Cortex-M 平台上该做法的最大隐患及安全替代方案是？",
      "options": [
        {
          "key": "A",
          "text": "`packed` 会让结构体无法走 UART DMA 发送，必须删掉 `packed` 并手动补齐 3 字节 0"
        },
        {
          "key": "B",
          "text": "`crc` 字段会被 `packed` 自动按大端字节序排列，直接解引用会导致高低字节全部颠倒"
        },
        {
          "key": "C",
          "text": "`&hdr->crc` 指向的是编译器在栈上构造的临时副本，函数内读取会拿到随机未定义栈值"
        },
        {
          "key": "D",
          "text": "转普通 `uint32_t *` 丢未对齐标记，在 M0 或开对齐陷阱时 HardFault，宜用 `memcpy`"
        }
      ],
      "answer": "D",
      "explanation": "这是一个高级嵌入式面试官极爱追问的实战细节：当通过 `hdr->crc` 直接访问 `packed` 成员时，编译器知道它未对齐，在不支持非对齐访问的核上会自动拆成 4 次字节读取；但一旦你**把 `&hdr->crc` 赋给普通的 `uint32_t *p`**，编译器就丢失了“未对齐”标记，函数内部会放心地生成 32 位 `LDR` 甚至 `LDM` 指令！在 Cortex-M0/M0+ 上直接硬件 HardFault，在 Cortex-M4 上虽然普通 `LDR` 默认支持非对齐，但 `LDM`/`STM`/`LDRD` 或开启 `CCR.UNALIGN_TRP` 时照样触发 UsageFault/HardFault。最稳妥且零 UB 的做法是 `uint32_t crc; memcpy(&crc, &hdr->crc, sizeof(crc));`（编译器在 `-O2` 下会把它优化成最安全高效的指令序列），或者按字节移位拼装。\n\nA 错在 `packed` 就是为了匹配紧凑线协议，并非不能发；B 错在 `packed` 只消填充不改大小端；C 错在取到的是真实未对齐偏移地址，不是副本。"
    },
    {
      "id": "v2-c-uni-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "union",
        "联合体",
        "字节对齐",
        "sizeof"
      ],
      "question": "在 32 位默认对齐平台下，定义联合体 `union pkt_u { uint8_t raw[9]; uint32_t word; };`。关于 `sizeof(union pkt_u)` 及内存特征，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "大小为 12 字节，既要能容纳最大成员，又须向上对齐到最大对齐数 4 的整数倍"
        },
        {
          "key": "B",
          "text": "大小为 13 字节，因为 `raw` 和 `word` 分别占用相邻内存并按 1 字节紧凑排列"
        },
        {
          "key": "C",
          "text": "大小为 16 字节，因为数组成员与 `uint32_t` 成员各自按 8 字节边界独立对齐"
        },
        {
          "key": "D",
          "text": "大小为 9 字节，因为联合体总大小严格等于其最大成员 `raw[9]` 的字节数"
        }
      ],
      "answer": "A",
      "explanation": "联合体（`union`）的经典易错坑就是只记住了“大小等于最大成员”，却忘了**尾部对齐规则**！如果定义了 `union pkt_u arr[2]`，为了保证第二个元素的 `word`（`uint32_t`）依然落在 4 字节对齐地址上，联合体的总大小必须同时满足两个条件：① ≥ 最大成员大小（9 字节）；② 是所有成员最大对齐数（4 字节）的整数倍。把 9 向上取整到 4 的倍数，就是 **12 字节**。\n\nD 漏掉了尾部对齐；B 把 `union` 当成了 `struct` 叠加；D 凭空编造了 8 字节对齐。"
    },
    {
      "id": "v2-c-uni-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "union",
        "大小端",
        "STM32",
        "代码推演"
      ],
      "question": "在 STM32F407（小端模式）上运行如下代码，输出结果是？\n```c\nunion {\n    uint32_t u32;\n    uint8_t  b[4];\n} u;\nu.u32 = 0x12345678U;\nprintf(\"%02X %02X\", u.b[0], u.b[3]);\n```",
      "options": [
        {
          "key": "A",
          "text": "`78 12`"
        },
        {
          "key": "B",
          "text": "`12 78`"
        },
        {
          "key": "C",
          "text": "`78 56`"
        },
        {
          "key": "D",
          "text": "`56 34`"
        }
      ],
      "answer": "A",
      "explanation": "小端模式（Little-Endian）口诀：**低字节存低地址**。对于 `0x12345678`，最低有效字节 `0x78` 存放在联合体起始最低地址 `b[0]`，往高地址依次是 `b[1]=0x56`、`b[2]=0x34`、`b[3]=0x12`。因此 `u.b[0]` 为 `78`，`u.b[3]` 为 `12`。利用联合体写一个 `is_little_endian()` 判定函数，是嵌入式 C 笔试最常考的手撕小题之一。\n\nB 是大端模式（网络字节序）的排布结果；D 和 C 混淆了高低半字的位置。"
    },
    {
      "id": "v2-c-uni-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "大小端",
        "BH1750",
        "I2C",
        "协议解析",
        "类型强转"
      ],
      "question": "在 STM32F103（小端）采集光照传感器 BH1750 时，I2C 连续读回 2 字节到 `uint8_t buf[2]`，数据手册注明 `buf[0]` 为高字节（MSB）、`buf[1]` 为低字节（LSB），实测 `buf[0]=0x01, buf[1]=0x20`（真实原始值应为 `0x0120`）。若直接执行 `uint16_t raw = *(uint16_t *)buf;`，拿到的值及正确写法是？",
      "options": [
        {
          "key": "A",
          "text": "拿到 `0x0020`，因小端 CPU 在强转 `uint16_t *` 时会自动截断高字节 `buf[0]`"
        },
        {
          "key": "B",
          "text": "拿到 `0x0210`，因 I2C 总线按低位先传（LSB First）导致每个字节内部比特反转"
        },
        {
          "key": "C",
          "text": "拿到 `0x2001`，因大小端颠倒且有对齐风险，应写 `((uint16_t)buf[0]<<8)|buf[1]`"
        },
        {
          "key": "D",
          "text": "拿到 `0x0120`，但需加 `volatile` 防止编译器把两次 I2C 字节读取指令重排"
        }
      ],
      "answer": "C",
      "explanation": "传感器（BH1750、AHT20、MPU6050）和网络报文普遍采用**大端序（高字节先发、落到 `buf[0]`）**，而 STM32 是小端架构，按 `*(uint16_t *)buf` 读取时会把低地址 `buf[0]=0x01` 当低字节、高地址 `buf[1]=0x20` 当高字节，结果拼出错误的 `0x2001`（光照值瞬间暴涨 28 倍！）。此外如果 `buf` 恰巧落在奇数地址，强转 `uint16_t *` 还有严格别名与非对齐隐患。用移位拼装 `((uint16_t)buf[0] << 8) | buf[1]`（注意先强转 `uint16_t` 再左移，防 16 位平台溢出）既彻底无关 CPU 大小端，又完全安全无对齐问题。\n\nD 错在大小端根本不匹配；A 错在强转不会截断；B 错在 I2C 标准协议是 **MSB First（高位先传）**，字节内部比特并没有反转（UART 才是 LSB First）。"
    },
    {
      "id": "v2-c-bit-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "位运算",
        "寄存器",
        "UB",
        "有符号左移"
      ],
      "question": "在 32 位嵌入式 C 代码中，想设置某控制寄存器的最高位（bit31），老工程师强烈要求写 `REG |= (1U << 31);` 而禁止写 `REG |= (1 << 31);`。最根本的技术依据是？",
      "options": [
        {
          "key": "A",
          "text": "`1 << 31` 在 32 位机上结果恒为 `0xFFFFFFFF`，会把寄存器所有 32 位全部置 1"
        },
        {
          "key": "B",
          "text": "字面量 `1` 默认是 `uint8_t` 类型，左移 31 位会全部移出并得到全 0 掩码"
        },
        {
          "key": "C",
          "text": "不加 `U` 后缀会导致编译器生成浮点移位指令，在无 FPU 的 STM32F103 上直接崩溃"
        },
        {
          "key": "D",
          "text": "字面量 `1` 默认是有符号 `int`，左移进入符号位（bit31）在 C 标准中属未定义行为"
        }
      ],
      "answer": "D",
      "explanation": "不带后缀的十进制整数 `1` 类型是**有符号 `int`**（32 位系统上范围为 `-2^31 ~ 2^31 - 1`）。ISO C 标准明确规定：对有符号正整数左移时，如果结果超出了该类型能表示的最大正数（`1 << 31` 等于 `2^31`，溢入符号位），属于**未定义行为（UB）**。在高优化级别下或静态检查工具（MISRA-C、Keil/GCC `-Wshift-overflow`）中这会引发隐患或告警；加上 `U` 后缀变为无符号 `unsigned int`，按模 `2^32` 运算定义清晰、结果严格等于 `0x80000000U`。翻开 STM32 标准库或 HAL 库头文件，所有位掩码宏无一例外都是 `1U << n` 或 `0x1UL << n`。\n\nB 错在整数字面量默认至少是 `int` 不是 `uint8_t`；C 错在整数运算与 FPU 无关；A 错在那是混淆了有符号右移算术扩展和左移。"
    },
    {
      "id": "v2-c-bit-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "位运算",
        "寄存器配置",
        "掩码",
        "优先级"
      ],
      "question": "在 STM32 外设驱动中，需要把 32 位寄存器 `REG` 的 `bit[7:4]` 修改为 `0xA`（二进制 `1010`），同时严格保持其余 28 位不变。下列写法唯一完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`REG = (REG & ~(0xFU << 4)) | (0xAU << 4);`"
        },
        {
          "key": "B",
          "text": "`REG |= (0xAU << 4);`"
        },
        {
          "key": "C",
          "text": "`REG = (REG & (~0xFU << 4)) | (0xAU << 4);`"
        },
        {
          "key": "D",
          "text": "`REG = (REG & ~(0xAU << 4)) | (0xAU << 4);`"
        }
      ],
      "answer": "A",
      "explanation": "修改寄存器的多比特字段，铁律是**“先用全 1 宽度掩码清零，再按位或写入新值”**。4 个比特的宽度掩码是 `0xFU`（`1111`），左移 4 位得到 `0x000000F0U`，按位取反得 `0xFFFFFF0FU`，与 `REG` 相与即可把 `bit[7:4]` 干净清零且其余 28 位丝毫不动，最后再 `| (0xAU << 4)` 写入 `1010`。\n\n三个干扰项全是实战高频翻车写法：B 忘了先清零，若原来 `bit[7:4]` 是 `0x5`，或完变成 `0xF` 而不是 `0xA`；B 清零掩码写成了 `0xA`（只清了 bit7 和 bit5，原来 bit6/bit4 的 1 残留下来）；C 极其阴险——`~` 优先级高于 `<<`，`~0xFU` 是 `0xFFFFFFF0U`，再左移 4 位变成 `0xFFFFFF00U`，把 `bit[3:0]` 也全给误清零了！"
    },
    {
      "id": "v2-c-bit-3",
      "category": "C语言核心",
      "type": "multiple",
      "difficulty": 3,
      "tags": [
        "位运算",
        "BSRR",
        "ODR",
        "原子操作",
        "STM32"
      ],
      "question": "在 STM32F407 + FreeRTOS 多任务或中断环境中，需要把 `GPIOA` 的 Pin5 拉高（同时另一个高优先级中断也在操作 `GPIOA` 的 Pin6）。对比 `GPIOA->ODR |= (1U << 5);` 与 `GPIOA->BSRR = (1U << 5);`，以下说法正确的有？（多选）",
      "options": [
        {
          "key": "A",
          "text": "`BSRR` 只需单次 32 位写操作，硬件仅置位对应为 1 的引脚，天然原子且无需关中断"
        },
        {
          "key": "B",
          "text": "`BSRR` 写 0 的比特位会自动把对应引脚拉低，因此必须先读出 `BSRR` 再做按位或"
        },
        {
          "key": "C",
          "text": "要原子拉低 Pin5 时，向 `BSRR` 的高 16 位对应位写 1（即 `1U << (5 + 16)`）即可"
        },
        {
          "key": "D",
          "text": "`ODR |=` 需经历读-改-写三步，若期间中断改了 Pin6，主任务回写时会覆盖掉 Pin6 的状态"
        }
      ],
      "answer": [
        "A",
        "C",
        "D"
      ],
      "explanation": "这就是把 C 语言位运算和 STM32 硬件设计打通的经典例子：`ODR |= (1U << 5)` 在 CPU 层面是 `LDR → ORR → STR` 三条指令，如果高优先级 ISR（比如你的声光报警或 SPI 片选控制）恰好插在 `LDR` 和 `STR` 之间修改了同组 `GPIOA` 的 Pin6，等主任务执行 `STR` 时就会拿旧快照把 Pin6 覆盖还原！ST 工程师专门设计了 `BSRR`（Bit Set/Reset Register）：低 16 位写 1 置高、高 16 位写 1 置低，**写 0 硬件完全忽略不产生任何效果**，所以单条 `STR` 就能原子操作任意单个引脚，不需要读-改-写，也无需关中断。HAL 库的 `HAL_GPIO_WritePin()` 底层正是直接写 `BSRR`。\n\nB 错在把 `BSRR` 的“写 0 无效”特性说反了，且 `BSRR` 本身是只写寄存器，根本不需要也不能靠先读后或来用。"
    },
    {
      "id": "v2-c-int-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "隐式转换",
        "有符号无符号",
        "整数提升"
      ],
      "question": "在 32 位系统上运行如下代码，输出结果是什么？\n```c\nint a = -1;\nunsigned int b = 1;\nif (a < b) printf(\"A\");\nelse       printf(\"B\");\n```",
      "options": [
        {
          "key": "A",
          "text": "输出 `B`，因 `int` 隐式转无符号，`-1` 变成极大正数 `0xFFFFFFFFU`"
        },
        {
          "key": "B",
          "text": "输出结果不确定，取决于目标 CPU 底层硬件采用原码、反码还是补码来表示有符号负数"
        },
        {
          "key": "C",
          "text": "输出 `A`，因为数学上 `-1` 小于 `1`，同秩整数比较时默认优先按有符号规则计算"
        },
        {
          "key": "D",
          "text": "编译阶段直接报错，标准 C 语法严格禁止有符号整型与无符号整型直接做大小关系比较"
        }
      ],
      "answer": "A",
      "explanation": "记住 C 语言的**寻常算术转换（Usual Arithmetic Conversions）**铁律：当相同等级的 `int` 和 `unsigned int` 混在一起运算或比较时，**有符号数向无符号数看齐**！`-1` 转成 32 位 `unsigned int` 变成 `4294967295`（`0xFFFFFFFFU`），显然远大于 `1`，所以 `a < b` 为假，输出 `B`。日常写代码最容易踩雷的是 `if (len < sizeof(buf))`——`sizeof` 返回无符号 `size_t`，一旦 `len` 是返回错误码 `-1` 的 `int`（例如 `recv()` 或 `aht20_read()` 返回 `-1`），`-1 < sizeof(buf)` 居然判断为假！\n\nC 错把转换方向搞反；D 错在 C 语言只给警告（开 `-Wsign-compare`）不会报错；B 错在无符号转换按模 `2^N` 标准定义，结果在所有平台上严格确定。"
    },
    {
      "id": "v2-c-int-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "无符号回绕",
        "定时超时",
        "SysTick",
        "隐式转换"
      ],
      "question": "在你的 STM32F103 裸机环境监测系统中，`uint32_t g_ms_tick` 每 1ms 自增一次，约 49.7 天会从 `0xFFFFFFFFU` 回绕到 `0`。假设要判断是否已过 `timeout = 250U` ms，下列哪种写法在 `g_ms_tick` 发生 32 位溢出回绕时依然严格正确？",
      "options": [
        {
          "key": "A",
          "text": "`if (g_ms_tick - timeout >= start)`"
        },
        {
          "key": "B",
          "text": "`if ((int32_t)g_ms_tick - (int32_t)start >= (int32_t)timeout)`"
        },
        {
          "key": "C",
          "text": "`if ((uint32_t)(g_ms_tick - start) >= timeout)`"
        },
        {
          "key": "D",
          "text": "`if (g_ms_tick >= start + timeout)`"
        }
      ],
      "answer": "C",
      "explanation": "你在简历中做了 72 小时连续稳定性测试，而工业设备往往要跑几个月，**32 位无符号减法天然抗回绕**是嵌入式时间片调度的必考基石。假设 `start = 0xFFFFFF00U`，经过 256ms 后 `g_ms_tick` 回绕成 `0x00000000U`：无符号减法 `(uint32_t)(0x00000000U - 0xFFFFFF00U)` 按模 `2^32` 运算精确等于 `0x100U`（256 ≥ 250），判定完全准确！只要真实经过的时间小于 `2^32` ms，B 永远不会误判。\n\n三个干扰项在回绕瞬间全会翻车：D 在 `start + timeout` 提前溢出变成小正数（如 `0x000000FA`）时，此时 `g_ms_tick = 0xFFFFFF01` 立刻满足 `>=` 导致**瞬间误触发超时**；C 做有符号减法在跨 `0x7FFFFFFF → 0x80000000` 处可能产生有符号溢出（UB）；D 当 `g_ms_tick < timeout`（刚回绕完 0~249ms 内）时，`g_ms_tick - timeout` 会下溢成极大正数导致立刻误判。"
    },
    {
      "id": "v2-c-int-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "无符号下溢",
        "循环死循环",
        "DMA分块",
        "Bootloader"
      ],
      "question": "在 STM32F407 分块刷 ST7789 屏幕（避开 DMA `NDTR` 65535 上限）时，写出下面循环，结果屏幕卡死且程序跑飞：\n```c\nuint32_t remain = 76800; // 240 * 320 半字\nwhile (remain > 0) {\n    uint16_t chunk = 60000;\n    dma_send_halfwords(p, chunk);\n    p += chunk;\n    remain -= chunk;\n}\n```\n导致死循环与越界访问的直接原因是？",
      "options": [
        {
          "key": "A",
          "text": "`p += chunk` 每次只加 1 字节而不是半字，导致 DMA 重复发送同一片显存区"
        },
        {
          "key": "B",
          "text": "`uint16_t chunk = 60000` 超出了 16 位整型上限 32767，导致 `chunk` 变为负数并死循环"
        },
        {
          "key": "C",
          "text": "`remain` 为 `uint32_t` 而 `chunk` 为 `uint16_t`，两者相减时 `remain` 会被截断为 16 位"
        },
        {
          "key": "D",
          "text": "第二轮循环 `remain` 为 16800 却减去了 60000，无符号数下溢为 `4294924096`，导致无限越界发送"
        }
      ],
      "answer": "D",
      "explanation": "第一轮循环发完 60000 半字后，`remain = 16800`；第二轮没有取 `chunk = (remain > 60000) ? 60000 : remain;`，直接又发 60000 并执行 `remain -= 60000`。因为 `remain` 是无符号 `uint32_t`，它不会变成 `-43200` 结束循环，而是**无符号下溢成 `0xFFFF5740U`（42.9 亿）**！于是 `while (remain > 0)` 永远为真，`p` 指针一路越界扫穿整个 SRAM/外设地址空间直到触发 HardFault。同类错误还有倒序循环 `for (uint32_t i = n - 1; i >= 0; i--)`——`i` 永远 `>= 0`，必死循环。\n\nB 错在 `uint16_t` 上限是 65535 不是 32767；C 错在整数运算向更宽类型 `uint32_t` 提升不会截断；A 错在如果 `p` 是 `uint16_t *`，`p += chunk` 正好步进 `chunk` 个半字。"
    },
    {
      "id": "v2-c-ops-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "运算符优先级",
        "位运算",
        "状态位校验",
        "AHT20"
      ],
      "question": "在校验 AHT20 温湿度传感器的状态字节 `status`（bit7 为 1 表示忙、bit3 为 1 表示已校准）时，某行代码写成：\n```c\nif (status & 0x08 == 0x08)\n```\n当 `status = 0x18`（bit3 已置 1）时，该 `if` 条件的真实求值结果及原因是？",
      "options": [
        {
          "key": "A",
          "text": "为假（0），因为 `0x18` 的 bit4 为 1 导致 `status & 0x08` 的结果等于 `0x18` 而非 `0x08`"
        },
        {
          "key": "B",
          "text": "为真（1），因为 `==` 与 `&` 同级且从左到右结合，等价于 `(status & 0x08) == 0x08`"
        },
        {
          "key": "C",
          "text": "为假（0），因为 `==` 优先级高于 `&`，实际按 `status & (0x08 == 0x08)` 即 `0x18 & 1` 求值"
        },
        {
          "key": "D",
          "text": "为真（1），因为按位与 `&` 优先级高于 `==`，先算 `0x18 & 0x08` 再与 `0x08` 相等比较"
        }
      ],
      "answer": "C",
      "explanation": "这是 C 语言创始人 Dennis Ritchie 本人都承认的“历史设计遗留大坑”：**关系运算符（`==`, `!=`, `<`, `>`）的优先级高于按位与/异或/或（`&`, `^`, `|`）**！因此 `status & 0x08 == 0x08` 被编译器解析为 `status & (0x08 == 0x08)` → `status & 1`，它居然在检查 **bit0** 而不是 **bit3**！代入 `status = 0x18`（二进制 `0001_1000`），`0x18 & 1 == 0`，结果完全判反！你在做 AHT20 状态位校验加固把首读成功率从 30% 拉到 98% 时，位掩码判断一律必须加括号：`if ((status & 0x08U) == 0x08U)`。\n\nD 和 B 都记反了优先级表；A 算错了按位与结果，`0x18 & 0x08` 本应等于 `0x08`。"
    },
    {
      "id": "v2-c-ops-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "短路求值",
        "自增",
        "空指针保护",
        "代码推演"
      ],
      "question": "运行下面代码段后，变量 `a`、`b`、`c` 的最终值依次是？\n```c\nint a = 0, b = 1, c = 2;\nif (a++ && ++b || c++)\n    b += 10;\n```",
      "options": [
        {
          "key": "A",
          "text": "`a=0, b=11, c=3`"
        },
        {
          "key": "B",
          "text": "`a=1, b=11, c=2`"
        },
        {
          "key": "C",
          "text": "`a=1, b=12, c=3`"
        },
        {
          "key": "D",
          "text": "`a=1, b=11, c=3`"
        }
      ],
      "answer": "D",
      "explanation": "`&&` 优先级高于 `||`，所以条件等价于 `(a++ && ++b) || (c++)`。第一步算 `a++`：后缀自增返回旧值 `0`（同时 `a` 变为 `1`）；因为左操作数为假，`&&` 发生**短路求值**，右侧 `++b` 根本不执行（`b` 保持 `1`），整个 `(a++ && ++b)` 得 `0`。第二步由于 `||` 左侧为假，继续算右侧 `c++`：返回旧值 `2`（非零即真，同时 `c` 变为 `3`），条件成立执行 `b += 10`，最终 `b = 11`。所以结果是 `a=1, b=11, c=3`。工程上最经典的短路用法就是 `if (dev != NULL && dev->ready)`——左边为假时不执行右边，彻底避免解引用空指针。\n\nC 忘了 `&&` 短路导致把 `++b` 算进去了；A 忘了 `a++` 虽然返回 0 但副作用已让 `a` 变成 1；B 误以为 `||` 被短路没执行 `c++`。"
    },
    {
      "id": "v2-c-ops-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "序列点",
        "未定义行为",
        "自增",
        "跨编译器移植"
      ],
      "question": "某段老代码里写了 `int i = 1; int k = (i++) + (++i);` 以及 `tx_buf[i] = i++;`。在 Keil ARMCC 下“看起来能跑”，但迁移到 GCC `-O2` 后结果完全不同。最准确的解释是？",
      "options": [
        {
          "key": "A",
          "text": "C 标准规定加法严格从左到右求值，GCC `-O2` 违反标准导致结果异常，应降为 `-O0`"
        },
        {
          "key": "B",
          "text": "加上括号 `(i++) + (++i)` 即可插入序列点，出问题的只有没加括号的 `tx_buf[i] = i++`"
        },
        {
          "key": "C",
          "text": "同一变量在两个序列点之间被修改多次或既修改又无序读取，属未定义行为（UB），不可依赖求值顺序"
        },
        {
          "key": "D",
          "text": "只要把 `i` 声明为 `volatile int i`，编译器就会强制按从左到右顺序执行并保证跨平台一致"
        }
      ],
      "answer": "C",
      "explanation": "C 语言只对极少数运算符定义了**序列点（Sequence Point）**和求值顺序——主要是 `&&`、`||`、`?:`、逗号 `,` 和完整表达式末尾的 `;`。对于 `+`、`-`、`=` 和函数参数列表 `f(i++, i++)`，标准**不规定**左右操作数谁先求值；在一个序列点之间对同一个标量 `i` 修改超过一次（`(i++) + (++i)`），或者修改的同时又用于非确定值的目的（`tx_buf[i] = i++`），都属于**未定义行为（UB）**。不同编译器、不同优化级别生成不同结果完全合法，唯一正确的做法是拆成两条清晰语句。\n\nA 错在 `+` 并没有从左到右的求值保证；B 是极常见误区——**括号只改变结合性，不产生序列点**；D 错在 `volatile` 也无法把 UB 变成有定义行为。"
    },
    {
      "id": "v2-c-mac-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "宏定义",
        "typedef",
        "指针类型",
        "预处理"
      ],
      "question": "对比下面两组指针类型别名写法，关于变量 `a`、`b`、`c`、`d` 的真实类型，判断正确的是？\n```c\n#define P_U8 uint8_t *\ntypedef uint8_t *u8_ptr_t;\n\nP_U8 a, b;\nu8_ptr_t c, d;\n```",
      "options": [
        {
          "key": "A",
          "text": "`a, b, c, d` 全部是 `uint8_t *` 指针类型，两种写法在语义上完全等价"
        },
        {
          "key": "B",
          "text": "`a, b` 都是 `uint8_t *` 指针，而 `d` 因为未加 `*` 退化为 `uint8_t` 变量"
        },
        {
          "key": "C",
          "text": "`a, c, d` 是 `uint8_t *` 指针，而 `b` 只是普通的 `uint8_t` 字节变量"
        },
        {
          "key": "D",
          "text": "`P_U8 a, b;` 会在编译阶段直接报错，因为宏展开不允许同时声明多个变量"
        }
      ],
      "answer": "C",
      "explanation": "`#define` 只是预处理阶段的纯文本机械替换，根本不懂 C 语法，所以 `P_U8 a, b;` 展开后就是 `uint8_t * a, b;`——`*` 只结合在 `a` 上，`b` 悄无声息地变成了普通 `uint8_t` 变量！而 `typedef` 是在编译阶段给类型起真正的别名，作为整体类型说明符修饰整条声明，因此 `c` 和 `d` 都是货真价实的 `uint8_t *`。此外 `typedef` 还遵守作用域规则且能参与类型检查，给函数指针、结构体起别名时一律应优先用 `typedef`。\n\nA 和 B 把两者的行为完全记混；D 错在展开后的 `uint8_t * a, b;` 是合法 C 语法，编译器连报错都不会，坑埋得更深。"
    },
    {
      "id": "v2-c-mac-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "宏定义",
        "副作用",
        "自增",
        "代码推演"
      ],
      "question": "运行下面带有宏函数的代码段后，`m`、`x`、`y` 的值依次是？\n```c\n#define MAX(a, b) ((a) > (b) ? (a) : (b))\n\nint x = 3, y = 5;\nint m = MAX(x++, y++);\n```",
      "options": [
        {
          "key": "A",
          "text": "`m=6, x=5, y=6`"
        },
        {
          "key": "B",
          "text": "`m=5, x=4, y=6`"
        },
        {
          "key": "C",
          "text": "`m=5, x=4, y=7`"
        },
        {
          "key": "D",
          "text": "`m=6, x=4, y=7`"
        }
      ],
      "answer": "D",
      "explanation": "把宏原封不动展开看就一目了然：`int m = ((x++) > (y++) ? (x++) : (y++));`。第一步算条件 `(x++) > (y++)`：后缀自增返回旧值比较 `3 > 5`（假），同时两个变量各加 1 变成 `x=4, y=6`；由于条件为假，走 `:` 右侧分支再算一次 `(y++)`——返回当前 `y` 的值 **6** 赋给 `m`，同时 `y` 再次自增变成 **7**！所以最终 `m=6, x=4, y=7`。这就是为什么在写传感器采样限幅、队列长度取最小值时，绝不能把带 `++` 或函数调用（如 `MAX(adc_read(), 100)`，会导致 ADC 重复读两次！）的表达式塞进普通宏里，应改用 `static inline` 函数或 GCC 语句表达式。\n\nB 是按普通函数“实参只求值一次”的心算结果；C 忘了第二次 `y++` 拿到的是已加过 1 的 6；A 算错了条件真假分支。"
    },
    {
      "id": "v2-c-mac-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "宏定义",
        "do while 0",
        "语法陷阱",
        "HAL库"
      ],
      "question": "翻看 STM32 HAL 库源码（如 `__HAL_RCC_GPIOA_CLK_ENABLE()`）会发现多语句宏全用 `do { ... } while (0)` 包裹，而不是只用花括号 `{ ... }`。如果改成仅用 `{ ... }`，在下面哪种调用场景下会直接引发编译失败？\n```c\n#define LED_ON() { GPIOA->BSRR = (1U << 5); g_led = 1; }\n```",
      "options": [
        {
          "key": "A",
          "text": "仅用 `{ ... }` 时宏内两条语句无法按序执行，开启 `-O2` 优化后第二条赋值会被丢弃"
        },
        {
          "key": "B",
          "text": "在 `while (1)` 循环体内直接写 `LED_ON();` 会导致外层 `while` 循环提前异常终止"
        },
        {
          "key": "C",
          "text": "仅用 `{ ... }` 会多开辟一层函数栈帧消耗大量 RAM，而 `do-while(0)` 能消除栈帧开销"
        },
        {
          "key": "D",
          "text": "在 `if (err) LED_ON(); else ...` 中，`}` 后分号断 `if` 致 `else` 错"
        }
      ],
      "answer": "D",
      "explanation": "把 `LED_ON();` 展开塞进 `if-else` 里就能瞬间看穿：`if (err) { GPIOA->BSRR = (1U << 5); g_led = 1; }; else LED_OFF();`——注意右花括号 `}` 后面跟着调用者习惯加上的那个分号 `;`！这个多余分号构成了一条空语句，把整个 `if` 语句提前终结了，紧随其后的 `else` 找不到配对的 `if`，编译直接报 `expected expression before 'else'`。用 `do { ... } while (0)`（注意末尾**不带分号**）包裹后，调用者写的分号恰好补全 `while (0);`，把它变成一条天衣无缝的单个复合语句，且在 `-O0` 以上优化里 `while (0)` 不会产生任何额外跳转指令。\n\nB 错在 `while(1)` 循环体本身有外层花括号不会受影响；C 错在普通块作用域与 `do-while(0)` 都不涉及新函数栈帧；A 纯属臆测。"
    },
    {
      "id": "v2-c-mem-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "内存布局",
        "Flash",
        "SRAM",
        "段分布"
      ],
      "question": "在 STM32F407 固件的内存分布中，关于 `.text`、`.rodata`、`.data`、`.bss` 四个段的存放介质与内容对应关系，完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`.rodata` 存放所有局部 `const` 变量，`.bss` 存放 `malloc` 申请的未初始化动态堆内存"
        },
        {
          "key": "B",
          "text": "`.text` 只驻留 Flash；`.rodata`、`.data` 和 `.bss` 在启动时都会从 Flash 完整拷贝到 SRAM"
        },
        {
          "key": "C",
          "text": "`.text` 和 `.rodata` 只驻留 Flash；`.data` 在 Flash 存初值且运行期拷入 SRAM；`.bss` 只占 SRAM"
        },
        {
          "key": "D",
          "text": "`.data` 和 `.bss` 都只在 SRAM 分配且均不占 Flash 镜像体积，上电后全部由启动文件清零"
        }
      ],
      "answer": "C",
      "explanation": "把这四个段和 STM32 的物理存储（512KB Flash + 192KB SRAM）一一对上号，看 `.map` 文件和排 HardFault 就再也不会迷糊：\n- `.text`（机器指令）和 `.rodata`（全局 `const` 常量、字符串字面量）：只读不变，直接放在 Flash 里就地执行与读取；\n- `.data`（有非零初值的全局/静态变量）：运行期要修改所以必须在 SRAM，但掉电不能丢初值，所以 Flash 里也必须存一份备份，上电由启动代码搬运到 SRAM；\n- `.bss`（未初始化或初值为 0 的全局/静态变量）：只需记录起止地址，不占 Flash 镜像，上电由启动代码一并 `memset` 清零，仅占 SRAM。\n\nB 错在 `.rodata` 不必拷到 SRAM；D 错在 `.data` 的非零初值必占 Flash；A 错在局部 `const` 一般在栈或寄存器中，动态堆内存位于独立 Heap 区也不属于 `.bss`。"
    },
    {
      "id": "v2-c-mem-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "内存布局",
        "Keil",
        "map文件",
        "计算推演"
      ],
      "question": "在 Keil MDK 编译你的 STM32F407 天气时钟 APP 固件后，输出如下统计信息：\n`Program Size: Code=48000 RO-data=12000 RW-data=2400 ZI-data=25600`\n该固件烧录进内部 Flash 至少占用多少字节，上电运行期静态占用 SRAM 多少字节？",
      "options": [
        {
          "key": "A",
          "text": "Flash 占 62400 字节，SRAM 占 28000 字节"
        },
        {
          "key": "B",
          "text": "Flash 占 60000 字节，SRAM 占 28000 字节"
        },
        {
          "key": "C",
          "text": "Flash 占 88000 字节，SRAM 占 40000 字节"
        },
        {
          "key": "D",
          "text": "Flash 占 62400 字节，SRAM 占 25600 字节"
        }
      ],
      "answer": "A",
      "explanation": "Keil 的四个统计项正好对应 ELF 的经典段：`Code` = `.text`，`RO-data` = `.rodata`，`RW-data` = `.data`，`ZI-data` = `.bss`（含启动文件预留的全局 `Stack` 和 `Heap`）。\n- **Flash 占用** = `Code + RO-data + RW-data` = `48000 + 12000 + 2400` = **62400 字节**（因为 `RW-data` 的初始值必须烧在 Flash 里，这决定了你 448KB APP 分区够不够装、Bootloader 串口传 375KB 固件要传多久）；\n- **SRAM 占用** = `RW-data + ZI-data` = `2400 + 25600` = **28000 字节**。\n\nB 漏算了 `RW-data` 在 Flash 中的初值副本；D 漏算了 `RW-data` 在 SRAM 中的运行空间；C 把 `ZI-data` 也错算进了 Flash（实际上 `.bin` 镜像里根本不存 `ZI-data` 的大片零字节）。"
    },
    {
      "id": "v2-c-mem-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "bss",
        "data",
        "Flash",
        "固件体积",
        "Bootloader"
      ],
      "question": "在天气时钟工程里，你定义了一个 16KB 的显示行缓冲：`uint8_t g_disp_buf[16384] = {0};`。后来测试时顺手把初始化改成了 `uint8_t g_disp_buf[16384] = {1};`，结果发现生成的 `.bin` 升级固件体积瞬间暴涨了约 16KB，串口升级多花了 1.6 秒。根本原因是？",
      "options": [
        {
          "key": "A",
          "text": "全 0 初始化默认放进外部 SPI Flash，而非零初始化强制放进内部 Flash 致体积变大"
        },
        {
          "key": "B",
          "text": "写 `= {1}` 会把全部 16384 个元素都设为 1，迫使启动代码改用逐字节赋值指令"
        },
        {
          "key": "C",
          "text": "数组从 `.bss` 迁入 `.data`，整个 16KB 初值被原样打包进 `.bin` Flash 镜像"
        },
        {
          "key": "D",
          "text": "写 `= {1}` 会触发编译器自动关闭压缩优化，把所有数组元素按 32 位展开存放"
        }
      ],
      "answer": "C",
      "explanation": "全零初始化的全局/静态数组 `= {0}` 会被编译器智能归入 `.bss`（ZI-data）段，在 `.bin` 镜像里只占 0 字节，上电由启动代码清零即可；但哪怕你只把第一个元素改成非零的 `1`，整个数组就不再全零，只能整体搬进 `.data`（RW-data）段——哪怕后面 16383 个字节都是 0，链接器（未开启 ARMCC RW 压缩时）也往往把整块 16KB 原样塞进 `.bin` 镜像！所以做 Bootloader 固件瘦身时，大缓冲区尽量保持未初始化或全 0 进 `.bss`，需要赋非零初值就在 `init()` 函数里写几行代码动态设置。\n\nD 错在不是按 32 位展开；B 是常见语法误区——`uint8_t a[16384] = {1};` 只把 `a[0]` 设为 1，其余 16383 个元素全是 0，并不是全 1；A 错在内部/外部 Flash 归属由链接脚本控制。"
    },
    {
      "id": "v2-c-stk-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "堆与栈",
        "FreeRTOS",
        "栈空间",
        "内存管理"
      ],
      "question": "关于嵌入式系统中栈（Stack）与堆（Heap）的机制对比，下列说法完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "栈由编译器自动管理、按 LIFO 分配释放且无外部碎片，Cortex-M 下通常从高地址向低地址生长"
        },
        {
          "key": "B",
          "text": "局部数组越界只会污染堆区元数据，绝对不会覆盖当前函数的返回地址 `LR`"
        },
        {
          "key": "C",
          "text": "堆的分配速度通常快于栈，因为 `malloc` 只需移动一次硬件 `SP` 指针即可完成任意大小分配"
        },
        {
          "key": "D",
          "text": "FreeRTOS 创建任务时指定栈大小 `512`，在 32 位 STM32F407 上意味着该任务只分配了 512 字节栈空间"
        }
      ],
      "answer": "A",
      "explanation": "栈分配本质上就是移动一次 `SP` 指针（如 `SUB SP, SP, #32`），单周期级别、绝不产生外部碎片；Cortex-M 采用满递减栈（Full Descending），`SP` 指向最后一个已压栈元素，每次压栈 `SP` 往**低地址**走。而堆由 `malloc`/`free` 或 FreeRTOS `pvPortMalloc` 通过空闲链表动态管理，耗时较长且易碎片化。\n\nC 把堆和栈说反了；D 直接关联你的天气时钟简历——FreeRTOS 的 `xTaskCreate` 的栈深度参数单位是 **`StackType_t`（字，在 32 位 STM32 上是 4 字节）**，所以你为独立传感器任务配的 `栈 512 words` 实际是 `512 * 4 = 2048` 字节！B 恰恰说反——局部数组在栈上，向高地址越界写正好踩烂保存着的 `LR` 返回地址，函数一返回立刻跑飞进 HardFault。"
    },
    {
      "id": "v2-c-stk-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "悬空指针",
        "栈帧回收",
        "局部变量",
        "UB"
      ],
      "question": "在 STM32 串口日志封装中，有人写了下面函数返回格式化后的温度字符串。单步调试时偶尔能打印出 `25.3C`，但一旦中间触发一次中断或调用其他函数，打印就立刻变成乱码：\n```c\nchar *fmt_temp(float t) {\n    char buf[16];\n    snprintf(buf, sizeof(buf), \"%.1fC\", t);\n    return buf;\n}\n```\n出现这种“有时对、有时乱”现象的根因是？",
      "options": [
        {
          "key": "A",
          "text": "`snprintf` 在函数返回瞬间会把 `buf` 内容异步刷回 SRAM，导致外层读取时序竞争"
        },
        {
          "key": "B",
          "text": "`char buf[16]` 长度不足以存放浮点字符串，`snprintf` 写越界破坏了浮点寄存器内容"
        },
        {
          "key": "C",
          "text": "C 语言禁止函数返回 `char *` 指针，必须在 `return` 前强转为 `void *` 才能保住内存"
        },
        {
          "key": "D",
          "text": "`buf` 是栈上局部变量，函数返回时仅回退 `SP` 并不擦除内存，一旦后续压栈或中断压帧就会覆写该区域"
        }
      ],
      "answer": "D",
      "explanation": "返回局部自动变量地址是 C 笔试与真实项目里头号“幽灵 Bug”。函数返回弹栈时，CPU 只是把栈指针 `SP` 往高地址加回 16 字节，**并不会把那 16 字节清零**。所以调用者刚拿到返回的悬空指针立刻读取时，残留在旧栈帧里的 `\"25.3C\"` 可能还没被盖掉，看起来“居然能跑”；但只要下一微秒来个定时中断（硬件自动往当前 `SP` 下方压入 R0-R3/R12/LR/PC/xPSR 8 个寄存器）或者再调一个函数，那块内存瞬间就被新栈帧覆盖成乱码！正确改法是由调用者传入缓冲与长度：`void fmt_temp(float t, char *out, size_t cap)`（兼顾安全与可重入）。\n\nA 错在 `snprintf` 是同步执行；B 错在 16 字节装 `\"25.3C\"` 绰绰有余且 `snprintf` 不会越界；C 错在强转 `void *` 改变不了内存生命周期。"
    },
    {
      "id": "v2-c-stk-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "MSP",
        "栈帧",
        "Bootloader",
        "HardFault",
        "局部变量"
      ],
      "question": "在 STM32F407 的 Bootloader 跳转 APP 代码中，写出了如下逻辑，结果运行到 `jump()` 时“APP 启动即黑屏”并触发 HardFault；用 pyOCD 看反汇编后，仅仅把局部变量 `jump` 改成了 `static` 全局变量就彻底修好：\n```c\nvoid boot_jump_app(uint32_t app_addr) {\n    typedef void (*entry_t)(void);\n    uint32_t app_sp = *(volatile uint32_t *)app_addr;\n    entry_t jump    = (entry_t)(*(volatile uint32_t *)(app_addr + 4U));\n    __set_MSP(app_sp);\n    jump();   // 此处触发 HardFault！\n}\n```\n最精准的底层根因是？",
      "options": [
        {
          "key": "A",
          "text": "`__set_MSP` 会把 Bootloader 的 `.text` 代码段从 Flash 卸载，导致下一条 `BLX` 取指失败"
        },
        {
          "key": "B",
          "text": "局部变量 `jump` 在栈上只占 2 字节装不下 32 位地址，改为 `static` 才扩展为 4 字节"
        },
        {
          "key": "C",
          "text": "`__set_MSP` 改了 `SP`，若 `jump` 存于栈帧 `[SP+offset]`，切栈后再读拿到的是新栈垃圾值"
        },
        {
          "key": "D",
          "text": "APP 向量表尚未经 `SCB->VTOR` 重定向，导致 `jump()` 无法解析正确的 `Reset_Handler` 偏移"
        }
      ],
      "answer": "C",
      "explanation": "这正是你简历中用 pyOCD 读取 `CFSR/HFSR`、异常压栈帧和反汇编亲手解决的经典底层 Bug！在 `-O0`（或寄存器紧张）编译下，局部变量 `jump` 被保存在 Bootloader 当前函数栈帧里（通过 `[SP, #offset]` 寻址）。当你先执行 `__set_MSP(app_sp)` 把 `SP` 一脚踢到 APP 的新栈顶后，紧接着的 `jump()` 在汇编里变成 `LDR r0, [sp, #offset]; BLX r0`——此时 CPU 从 **APP 刚上电还没初始化的新栈内存** 里读出了一个随机垃圾数，直接 `BLX` 跳进非法地址，当场 HardFault 黑屏！把 `jump` 改为 `static` 全局变量（或放在纯汇编/不依赖栈的寄存器里跳转）后，它改走 `.bss` 固定绝对地址寻址，彻底不受 `SP` 切换影响。\n\nB 错在所有指针在 32 位 ARM 上都是 4 字节；A 错在改 `MSP` 绝不影响 Flash 代码；D 很有迷惑性——漏设 `VTOR` 会导致**进入 APP 后第一次中断来时跑回 Bootloader 向量表**，而不是在跳转那一瞬间 `jump()` 就当场黑屏。"
    },
    {
      "id": "v2-c-mal-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "malloc",
        "calloc",
        "realloc",
        "内存泄漏"
      ],
      "question": "关于标准库动态内存函数 `malloc`、`calloc`、`realloc` 的行为与安全用法，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`realloc` 扩容总是在原内存地址原地向后延伸，绝对不会改变返回的指针地址"
        },
        {
          "key": "B",
          "text": "`malloc` 和 `calloc` 都会自动把新分配的内存全部清零，区别仅在于参数个数不同"
        },
        {
          "key": "C",
          "text": "`realloc(p, new_sz)` 失败返回 `NULL` 时原内存 `p` 依然有效，直接覆盖 `p` 会造成原内存泄漏"
        },
        {
          "key": "D",
          "text": "`realloc(p, new_sz)` 扩容失败时会返回 `NULL` 且自动释放原内存 `p`，可直接写 `p = realloc(p, new_sz)`"
        }
      ],
      "answer": "C",
      "explanation": "这是大厂笔试和代码 Review 最常抓的经典雷区：`realloc(p, new_sz)` 如果申请失败，会返回 `NULL`，但**不会释放原来的 `p`**！如果你偷懒写成 `p = realloc(p, new_sz);`，一旦扩容失败，`p` 被覆盖成 `NULL`，原来那块内存的唯一指针就丢了，再也没法 `free`，直接酿成内存泄漏。规范写法必须先接给临时指针：`void *tmp = realloc(p, new_sz); if (tmp) p = tmp;`。\n\nB 错在 `malloc` 返回的内存内容是未初始化垃圾值，只有 `calloc` 会清零；D 把 `realloc` 失败行为说反了；A 错在原块后面空闲不够时，`realloc` 会在别处重新找一块新内存、拷贝旧数据并释放旧块，返回的指针地址完全可能改变（所以别处缓存的旧指针会立刻变成悬空指针！）。"
    },
    {
      "id": "v2-c-mal-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "free",
        "空指针",
        "Double Free",
        "野指针"
      ],
      "question": "执行 `free(p)` 释放堆内存后，工程规范要求紧接着写 `p = NULL;`。关于 `free` 的边界行为，下列判断正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`free(p)` 内部会自动把调用者的指针变量 `p` 置为 `NULL`，外层再写 `p = NULL` 纯属多余"
        },
        {
          "key": "B",
          "text": "`free(NULL)` 在 C 标准中是安全无操作，把 `p` 置 `NULL` 可避免误触发 Double Free 未定义行为"
        },
        {
          "key": "C",
          "text": "`free(p)` 只释放 `p` 指向的前 4 字节，需要由用户手动传入当初 `malloc` 的大小才能全部回收"
        },
        {
          "key": "D",
          "text": "`free(NULL)` 会直接触发段错误或 HardFault，因此置空后再次 `free(p)` 一定会崩溃"
        }
      ],
      "answer": "B",
      "explanation": "`free(p)` 是按值传递指针地址的，函数内部压根改不了外面的变量 `p`——所以释放完之后 `p` 依然指着那块已经归还给堆管理器的旧地址（悬空指针）。如果后续逻辑不小心又对它 `free(p)` 一次（Double Free），会直接破坏堆空闲链表元数据（轻则崩溃，重则在 Linux 下产生严重安全漏洞）。而 ISO C 标准明确规定 **`free(NULL)` 什么都不做、100% 安全**，所以养成 `free(p); p = NULL;` 的肌肉记忆，既能杜绝 Double Free，又能让后续判空检查立刻拦截误用。\n\nA 忘了 D 是值传递；D 把 `free(NULL)` 规则说反；C 错在堆分配器会在返回地址前的隐藏头部（Chunk Header）记录该块大小，所以 `free` 不需要传大小。"
    },
    {
      "id": "v2-c-mal-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "malloc",
        "内存碎片",
        "FreeRTOS",
        "heap_4",
        "长期稳定"
      ],
      "question": "在需要 7×24 小时连续运行的 STM32F407 + FreeRTOS 智能天气时钟中，为什么不建议在每分钟一次的 ESP32 HTTP/JSON 报文解析里频繁使用标准库 `malloc/free` 申请不同尺寸的零碎内存？",
      "options": [
        {
          "key": "A",
          "text": "Cortex-M4 硬件不支持动态堆寻址，`malloc` 申请的内存只能被 `main` 函数访问而不能被任务访问"
        },
        {
          "key": "B",
          "text": "标准库 `malloc` 在 STM32 上每次调用都会擦写一次内部 Flash，频繁调用会迅速磨坏芯片"
        },
        {
          "key": "C",
          "text": "长期变长分配释放易产生外部碎片导致“总空闲够却分配失败”，且默认非线程安全、耗时不确定"
        },
        {
          "key": "D",
          "text": "FreeRTOS 任务切换时会自动清空整个标准库 Heap 区，导致任务恢复后 `malloc` 数据丢失"
        }
      ],
      "answer": "C",
      "explanation": "嵌入式产品跑 10 分钟没问题、跑 7 天莫名死机，头号元凶之一就是**堆内存外部碎片**。频繁申请/释放大小不一的 JSON 节点，会把原本连续的堆切得支离破碎——哪怕系统还剩 20KB 空闲，想申请一块连续的 2KB 缓冲照样返回 `NULL`。此外，newlib/ARMCLib 的标准 `malloc` 默认没有针对 FreeRTOS 加锁，多任务并发调会直接踩坏堆链表，且查找空闲块的时间不可预测。实战标准解法是：**静态预分配固定缓冲区 / 定长内存池**，若确实要动态分配则统一用 FreeRTOS 的 `pvPortMalloc` + `heap_4`（支持相邻空闲块自动合并 + 内置调度器挂起互斥）。\n\nB 错在堆在 SRAM 不在 Flash；A 和 D 纯属无中生有。"
    },
    {
      "id": "v2-c-str-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "字符串字面量",
        "字符数组",
        "rodata",
        "sizeof"
      ],
      "question": "在 32 位 STM32 工程的函数内部定义以下两个变量，下列判断完全正确的是？\n```c\nchar *s1 = \"AT+RST\";\nchar  s2[] = \"AT+RST\";\n```",
      "options": [
        {
          "key": "A",
          "text": "`s1` 和 `s2` 都直接指向 Flash 中的同一段字面量，唯一区别是 `s2` 末尾没有 `'\\0'`"
        },
        {
          "key": "B",
          "text": "`sizeof(s1)` 为 4、`sizeof(s2)` 为 7；修改 `s2[0]` 合法，修改 `s1[0]` 属未定义行为（写只读区）"
        },
        {
          "key": "C",
          "text": "`sizeof(s1)` 与 `sizeof(s2)` 均为 7，且 `s1[0] = 'a'` 与 `s2[0] = 'a'` 均合法"
        },
        {
          "key": "D",
          "text": "`sizeof(s1)` 为 4、`sizeof(s2)` 为 6；两者内容都存放在栈上，函数返回后均可安全修改"
        }
      ],
      "answer": "B",
      "explanation": "`s1` 是一个 `char *` 指针变量（32 位平台占 **4 字节**），它本身在栈上，但指向的是位于 `.rodata` 只读段（Flash）的字符串字面量 `\"AT+RST\\0\"`；去写 `s1[0] = 'a'` 属于修改字符串字面量（UB，在 STM32 写 Flash 或 Linux 写只读页直接触发异常），所以工程上强烈建议写成 `const char *s1 = \"AT+RST\";` 让编译器帮你拦截误写。而 `s2` 是栈上的字符数组，编译器会把 `\"AT+RST\\0\"`（含末尾 `'\\0'` 共 **7 字节**）拷贝一份到栈上，因此 `sizeof(s2) == 7` 且可以随意修改 `s2[0]`。\n\nC 混为一谈；D 漏算了末尾 `'\\0'` 且误把字面量当栈内存；A 错在 `s2` 有完整拷贝且自带 `'\\0'`。"
    },
    {
      "id": "v2-c-str-2",
      "category": "C语言核心",
      "type": "text",
      "difficulty": 2,
      "tags": [
        "sizeof",
        "strlen",
        "转义字符",
        "计算推演"
      ],
      "question": "已知字符数组定义如下，计算 `sizeof(s) + strlen(s)` 的结果是多少？（直接填数字）\n```c\nchar s[] = \"A\\0BC\\x41\";\n```",
      "options": [],
      "answer": [
        "7"
      ],
      "explanation": "逐字节拆解 `char s[] = \"A\\0BC\\x41\";` 的内存内容：\n1. `'A'`（1B）\n2. `'\\0'`（八进制/空字符转义，1B）\n3. `'B'`（1B）\n4. `'C'`（1B）\n5. `'\\x41'`（十六进制转义表示字符 `'A'`，仅占 1B，不是 4B！）\n6. 字符串字面量自动追加的结束符 `'\\0'`（1B）\n\n`sizeof(s)` 在编译期统计整个数组的物理字节数，等于 **6**；`strlen(s)` 在运行期从首地址往后扫，遇到第一个 `'\\0'`（索引 1 处）立刻停止且不计入 `'\\0'`，等于 **1**。两者相加 `6 + 1 = 7`。"
    },
    {
      "id": "v2-c-str-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "strlen",
        "字符串结束符",
        "UART",
        "ESP32",
        "越界"
      ],
      "question": "在天气时钟项目里，UART+DMA 接收 ESP32 返回的 HTTP/JSON 响应到 `uint8_t rx_buf[512]`，收到 120 字节后直接调用 `strstr((char *)rx_buf, \"temp\")`，没有提前把 `rx_buf[120]` 置为 `'\\0'`。这会埋下什么隐蔽故障？",
      "options": [
        {
          "key": "A",
          "text": "因为 `rx_buf` 是 `uint8_t` 而不是 `char`，强转后 `strstr` 会按 2 字节步长跳过一半字符"
        },
        {
          "key": "B",
          "text": "`strstr` 会自动按 `sizeof(rx_buf)` 停在 512 字节处，只是多扫了 392 字节略微耗点 CPU"
        },
        {
          "key": "C",
          "text": "`strstr` 可能跨过第 120 字节继续匹配到上次残留的旧报文，甚至冲出 `rx_buf` 越界访问触发异常"
        },
        {
          "key": "D",
          "text": "DMA 硬件在串口空闲中断触发时会自动在接收末尾追加 `'\\0'`，不手动补零也不会有问题"
        }
      ],
      "answer": "C",
      "explanation": "DMA 硬件搬的是纯粹的原始二进制字节流，压根不知道什么叫 C 字符串结束符 `'\\0'`！如果你上一次收到的 300 字节天气 JSON 还在 `rx_buf[120..299]` 里残留着，这一次只收了 120 字节（比如一条出错的短响应）却没在末尾补 `rx_buf[rx_len] = '\\0'`（同时确保缓冲多留 1 字节容积 `rx_len < sizeof(rx_buf)`），`strstr`/`strlen` 就会一路穿透到旧残留里，居然把**上次的过期温度**当成本次响应解析出来；如果整块 `rx_buf` 恰好没有 0，还会直接冲出数组边界扫进相邻全局变量甚至非法内存！工程上解析串口帧要么先在 `rx_len` 处补 `'\\0'`，要么使用带长度上限的 `memmem` / 显式长度状态机解析。\n\nB 错在 `strstr` 根本不知道数组长度；A 错在 `uint8_t` 与 `char` 都是 1 字节；D 错在 DMA 绝不会擅自替你多写一个 `'\\0'`。"
    },
    {
      "id": "v2-c-cpy-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "memcpy",
        "memmove",
        "内存重叠"
      ],
      "question": "关于标准库函数 `memcpy` 与 `memmove` 的底层实现差异与使用边界，下列描述正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`memcpy` 按字节拷贝遇到 `'\\0'` 立即停止，`memmove` 则按指定长度完整拷贝二进制数据"
        },
        {
          "key": "B",
          "text": "源和目标内存重叠时 `memcpy` 属未定义行为；`memmove` 会检测重叠方向，必要时从高地址向低地址倒序拷贝"
        },
        {
          "key": "C",
          "text": "只要目标地址 `dst < src`（向前搬移），`memcpy` 在 C 标准中就被明文保证绝对安全"
        },
        {
          "key": "D",
          "text": "`memmove` 移动完数据后会把源内存区域清零，而 `memcpy` 会保留源内存中的原始数据"
        }
      ],
      "answer": "B",
      "explanation": "当 `src` 和 `dst` 有重叠且 `dst > src`（往高地址挪动）时，如果傻傻地从低地址往高地址逐字节拷贝，前面刚写入 `dst` 的字节就会把后面还没来得及读的 `src` 数据给覆盖毁掉！`memmove` 内部多做一步判断：一旦发现 `dst > src && dst < src + n`，就改为从尾部高地址向低地址倒序拷贝，因此无论怎么重叠都 100% 安全；而 `memcpy` 协议中声明指针带 `restrict` 语义，允许编译器/库函数做大胆的向量化或倒序优化，因此**只要内存存在重叠，无论 `dst < src` 还是 `dst > src`，调用 `memcpy` 在标准 D 中一律属未定义行为**！\n\nA 把 `memcpy` 和 `strcpy` 混了；D 是经典的望文生义坑（`memmove` 名字叫 move，其实并不清空源区）；C 是资深开发者也容易中招的细节——现代优化库里的 `memcpy` 可能从尾向头拷贝，即使 `dst < src` 重叠也照样可能翻车！"
    },
    {
      "id": "v2-c-cpy-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "strncpy",
        "strcpy",
        "字符串截断",
        "安全漏洞"
      ],
      "question": "运行下面代码段后，关于 `dst` 数组的内存内容与 `printf` 行为，判断正确的是？\n```c\nchar dst[4] = \"XYZ\";\nstrncpy(dst, \"ABCD\", sizeof(dst));\nprintf(\"%s\", dst);\n```",
      "options": [
        {
          "key": "A",
          "text": "`strncpy` 检测到空间不够存 `'\\0'`，直接放弃拷贝并保留原值 `XYZ`"
        },
        {
          "key": "B",
          "text": "`dst` 填满 `ABCD` 且不补 `'\\0'`，后续 `printf` 越界读属未定义行为"
        },
        {
          "key": "C",
          "text": "源串比 `n` 短时 `strncpy` 遇 `'\\0'` 即停，不会清零 `dst` 后面旧字节"
        },
        {
          "key": "D",
          "text": "`strncpy` 会自动留出最后 1 字节写 `'\\0'`，因此安全打印 `ABC`"
        }
      ],
      "answer": "B",
      "explanation": "`strncpy` 是 C 标准库里最臭名昭著的“伪安全函数”：只要源字符串前 `n` 个字符里没有 `'\\0'`（这里 `\"ABCD\"` 长度正好为 4 等于 `n`），`strncpy` 塞满 4 字节就拍屁股走人，**绝不会帮你补末尾的 `'\\0'`**！结果 `dst` 不是合法 C 字符串，`printf(\"%s\", dst)` 会冲出数组边界一路狂读。规范用法要么手动收尾 `strncpy(dst, src, sizeof(dst) - 1); dst[sizeof(dst) - 1] = '\\0';`，要么直接改用 `snprintf(dst, sizeof(dst), \"%s\", src)`（保证任何情况下末尾必带 `'\\0'`）。\n\nD 是绝大多数人对 `strncpy` 的错误幻想；A 纯属臆造；C 也刚好说反——源串比 `n` 短时，`strncpy` 会把剩余一直到第 `n` 字节**全部用 `'\\0'` 填满**（如果 `dst` 是 4KB 缓冲区而源串只有 5 字节，会白白浪费时间清零 4091 字节）。"
    },
    {
      "id": "v2-c-cpy-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "memmove",
        "memcpy",
        "协议帧解析",
        "Bootloader"
      ],
      "question": "在 Bootloader 串口接收线性缓冲区 `uint8_t rx[256]` 中，当前累计收了 `len = 100` 字节，已解析并消费掉前面完整的一帧 `frame_len = 32` 字节，现在要把剩下的 `68` 字节（`rx[32..99]`）挪回缓冲头部 `rx[0..67]`。下列写法最安全规范的是？",
      "options": [
        {
          "key": "A",
          "text": "`strncpy((char *)rx, (char *)(rx + 32), 68);`"
        },
        {
          "key": "B",
          "text": "`strcpy((char *)rx, (char *)(rx + 32));`"
        },
        {
          "key": "C",
          "text": "`memcpy(rx, rx + 32, 68);`"
        },
        {
          "key": "D",
          "text": "`memmove(rx, rx + 32, 68);`"
        }
      ],
      "answer": "D",
      "explanation": "源区域是 `[32, 99]`，目标区域是 `[0, 67]`，两段内存存在 `[32, 67]` 共 36 字节的重叠！如前所述，任何重叠拷贝调用 `memcpy`（C）都是标准未定义行为，即便在某些旧版逐字节库里碰巧能过，换到带 ARM 32/64 位突发优化的库就可能把固件包字节拷花、导致 CRC 校验莫名失败。必须用 `memmove(rx, rx + 32, 68)`（或者更进一步，直接改用**环形缓冲区 RingBuffer** 只移动读指针，彻底做到 0 拷贝！）。\n\nB 和 A 更离谱：固件升级包是任意二进制字节流，里面遍地都是 `0x00`，`strcpy`/`strncpy` 遇到第一个 `0x00` 字节就提前截断了！"
    },
    {
      "id": "v2-c-ext-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "编译链接四阶段",
        "extern",
        "volatile",
        "define"
      ],
      "question": "把 C 源码构建为 STM32 可烧录固件经历“预处理 → 编译 → 汇编 → 链接”四个阶段。`#define`、`volatile`、`extern` 这三个关键字/指令各自最核心的作用阶段依次是？",
      "options": [
        {
          "key": "A",
          "text": "预处理、汇编、编译"
        },
        {
          "key": "B",
          "text": "编译、预处理、链接"
        },
        {
          "key": "C",
          "text": "预处理、编译、链接"
        },
        {
          "key": "D",
          "text": "预处理、链接、编译"
        }
      ],
      "answer": "C",
      "explanation": "这是《嵌入式八股文》里的原题级高频考点，理顺四阶段就不会被问倒：\n1. **`#define`（预处理阶段）**：预处理器展开所有宏定义、条件编译和 `#include`，生成 `.i` 文件；编译器根本看不到宏名；\n2. **`volatile`（编译阶段）**：编译器把 C 代码翻译成汇编（`.s`）并做优化时，根据 `volatile` 抑制寄存器缓存和访存合并，老实生成 `LDR/STR` 指令；\n3. **`extern`（链接阶段）**：声明符号定义在其他目标文件（`.o`）中，编译阶段先留个未解析重定位表项，最终由**链接器**把所有 `.o` 和库拼在一起时填上真实内存地址（找不到就报 `undefined reference`）。"
    },
    {
      "id": "v2-c-ext-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "头文件保护",
        "extern",
        "多文件链接",
        "重定义"
      ],
      "question": "在公共头文件 `app_cfg.h` 中已经正确写了 `#ifndef APP_CFG_H` / `#define APP_CFG_H` / `#endif`，并在里面写了一句 `int g_mode = 0;`。随后 `ui.c` 和 `sensor.c` 都包含了 `app_cfg.h`，构建时链接阶段依然报错 `multiple definition of 'g_mode'`。原因是？",
      "options": [
        {
          "key": "A",
          "text": "`#ifndef` 宏名不能包含下划线，导致头文件保护开关完全没有生效"
        },
        {
          "key": "B",
          "text": "头文件保护仅阻止单个 `.c` 编译单元内重复包含，每个 `.c` 独立编译时宏都未定义，仍各自生成一份强符号定义"
        },
        {
          "key": "C",
          "text": "给 `g_mode` 赋初值 `0` 触发了编译器报错，删掉 `= 0` 写成 `int g_mode;` 就绝不会报链接冲突"
        },
        {
          "key": "D",
          "text": "只有用 `#pragma once` 才能防止多 `.c` 文件间的变量重复定义，`#ifndef` 仅对函数声明有效"
        }
      ],
      "answer": "B",
      "explanation": "每个 `.c` 文件都是由编译器**彼此独立地**从零开始预处理并编译成 `.o` 的！`ui.c` 编译时 `APP_CFG_H` 还没定义，于是展开头文件在 `ui.o` 里定义了全局强符号 `g_mode`；紧接着编译 `sensor.c` 是全新的预处理上下文，`APP_CFG_H` 照样没定义，于是又在 `sensor.o` 里定义了一遍 `g_mode`。最后链接器把 `ui.o` 和 `sensor.o` 合并，看到两个同名强符号直接报错！标准铁律：**头文件里只放 `extern int g_mode;` 声明（以及类型、`static inline`、宏），变量定义只放在唯一一个 `.c` 里**。\n\nA 纯属编造；D 错在 `#pragma once` 同样只管单个编译单元；C 是老 GCC 默认 `-fcommon` 留下的历史误解——从 GCC 10 起默认 `-fno-common`，头文件写 `int g_mode;` 照样报 `multiple definition`！"
    },
    {
      "id": "v2-c-ext-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "extern",
        "数组与指针",
        "链接器",
        "HardFault"
      ],
      "question": "在 `a.c` 中定义了全局数组 `uint8_t g_buf[32] = {0x01, 0x02, 0x03, 0x04};`，但在 `b.c` 中有人手误声明成 `extern uint8_t *g_buf;` 并在函数里读取 `uint8_t x = g_buf[0];`。为什么编译和链接全部通过，但单片机一运行到这句就触发 HardFault？",
      "options": [
        {
          "key": "A",
          "text": "`g_buf` 在 `a.c` 中位于 `.data` 段，而 `extern` 指针默认只允许访问 `.rodata` 段地址"
        },
        {
          "key": "B",
          "text": "链接器只按符号名匹配地址不核对 C 类型，`b.c` 把数组前 4 字节数据 `0x04030201` 误当指针地址解引用"
        },
        {
          "key": "C",
          "text": "数组在跨文件 `extern` 引用时自动退化为指针，崩溃是因为 `g_buf` 没有加 `volatile` 修饰"
        },
        {
          "key": "D",
          "text": "`extern uint8_t *g_buf;` 会在 `b.c` 中额外创建一个空指针覆盖掉 `a.c` 的数组符号"
        }
      ],
      "answer": "B",
      "explanation": "这是《C 专家编程》里最经典的跨文件杀手级真题，把“数组不是指针”和“C 链接器不检查类型”两个大考点揉成了一颗炸弹：C 语言不像 C++ 会做 Name Mangling（把类型编进符号名），链接器眼里 `a.o` 和 `b.o` 里只有一个光秃秃的符号名 `g_buf` 和它的地址（比如 `0x20000100`）。到了 `b.c` 运行 `g_buf[0]` 时，因为 `b.c` 以为 `0x20000100` 处存的是一个**指针变量**，CPU 先从 `0x20000100` 读出 4 字节内容（小端拼出来是 `0x04030201`），然后试图去访问 `0x04030201` 这个完全非法的保留地址读 1 字节，瞬间触发 BusFault/HardFault！防范办法：**绝对不要在 `.c` 里手写 `extern`**，统一在 `.h` 里写 `extern uint8_t g_buf[32];` 并让 `a.c` 和 `b.c` 同时包含它，让编译器帮你在编译期就抓出类型不匹配。\n\nC 错在“数组定义”和“指针定义”内存模型完全不同，跨文件声明不能互换；D 错在 `extern` 是声明不会新建变量；A 纯属杜撰。"
    },
    {
      "id": "v2-c-abi-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "AAPCS",
        "函数传参",
        "寄存器",
        "压栈",
        "ARM"
      ],
      "question": "在 32 位 ARM Cortex-M（如 STM32F407，遵循 AAPCS 调用约定）上，关于函数参数传递与返回值机制，下列说法准确的是？",
      "options": [
        {
          "key": "A",
          "text": "所有参数无论多少个一律从右向左全部压栈传递，寄存器 R0~R3 不参与传参"
        },
        {
          "key": "B",
          "text": "函数实参列表 `f(g1(), g2())` 中，C 标准强制规定必须先调用 `g2()` 再调用 `g1()`"
        },
        {
          "key": "C",
          "text": "前 4 个整型/指针参数依次通过 R0~R3 寄存器传递，超过 4 个的参数才通过栈传递，返回值通常走 R0"
        },
        {
          "key": "D",
          "text": "R4~R11 属于调用者保存寄存器，被调函数可以随意改写而无需在入口压栈保护"
        }
      ],
      "answer": "C",
      "explanation": "传统 x86-32（cdecl）确实习惯把参数从右向左全压栈，但你天天写的 STM32 是 ARM Cortex-M，遵循 **AAPCS（ARM Architecture Procedure Call Standard）**：前 4 个 32 位参数直接塞进 `R0、R1、R2、R3` 零内存开销传递，第 5 个及以上才压栈；32 位返回值放 `R0`（64 位放 `R0:R1`）。这也是为什么你在 pyOCD 看 HardFault 异常压栈帧时，硬件自动帮你保存的正好是 `R0-R3, R12, LR, PC, xPSR` 这 8 个调用者保存寄存器——顺带记住写嵌入式高频函数时，**参数尽量控制在 4 个以内**，性能最好且最省栈！\n\nA 是死背旧 x86 八股的典型错误；D 把保存责任说反了，`R4~R11` 是被调者保存（Callee-saved），被调函数要用必须先 `PUSH` 退出前 `POP`；B 也是经典误区——C 标准**不规定**函数实参的求值顺序，哪怕在从右向左压栈的平台上编译器也完全可以先算左边。"
    },
    {
      "id": "v2-c-abi-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "值传递",
        "二级指针",
        "内存泄漏",
        "代码推演"
      ],
      "question": "运行下面代码段后，关于 `buf` 的值及内存状态，判断正确的是？\n```c\nvoid alloc_rx(uint8_t *p, size_t n) {\n    p = (uint8_t *)malloc(n);\n}\n\nvoid test(void) {\n    uint8_t *buf = NULL;\n    alloc_rx(buf, 64);\n}\n```",
      "options": [
        {
          "key": "A",
          "text": "`alloc_rx` 返回时会自动回收局部变量 `p` 指向的 64 字节堆内存，不会发生泄漏"
        },
        {
          "key": "B",
          "text": "`buf` 依然为 `NULL`，且函数内申请的 64 字节堆内存指针丢失造成内存泄漏"
        },
        {
          "key": "C",
          "text": "`buf` 指向新申请的 64 字节堆内存，后续可直接写入并 `free(buf)`"
        },
        {
          "key": "D",
          "text": "代码无法通过编译，因为 `NULL` 不能作为实参传递给 `uint8_t *` 形参"
        }
      ],
      "answer": "B",
      "explanation": "C 语言里**一切传参本质都是值传递**。把 `buf` 传给 `alloc_rx` 时，形参 `p` 只是把 `buf` 里的值（`NULL`）拷贝了一份放进自己的寄存器/栈槽；函数里执行 `p = malloc(64)` 改的是副本 `p`，外面的 `buf` 纹丝不动仍是 `NULL`。函数返回后 `p` 销毁，那 64 字节堆块彻底失去引用，直接泄漏！想在函数里修改外部指针本身的指向，只有两条正道：① 传二级指针 `void alloc_rx(uint8_t **pp, size_t n)` 内部写 `*pp = malloc(n);`；② 更简洁地直接用返回值返回 `uint8_t *alloc_rx(size_t n)`。\n\nC 误把指针的值传递当成了引用传递；A 混淆了栈变量销毁和堆内存释放（销毁指针不释放堆）；D 错在传 `NULL` 完全合法。"
    },
    {
      "id": "v2-c-abi-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "结构体传参",
        "FreeRTOS",
        "栈溢出",
        "性能优化"
      ],
      "question": "在你的 STM32F407 + FreeRTOS 天气时钟中，传感器/显示任务栈深为 `512 words`（2048 字节）。某结构体 `weather_info_t` 含城市名、多日预报等字段共占 640 字节。若把绘制函数写成 `void ui_render(weather_info_t info)` 并在内部又按值传给子函数 `void ui_draw_card(weather_info_t info)`，最直接的工程风险与改进方案是？",
      "options": [
        {
          "key": "A",
          "text": "C 语言禁止大结构体按值传参，必须开启 C99 扩展选项才能把 640 字节传入函数"
        },
        {
          "key": "B",
          "text": "结构体按值传参会把副本拷入堆区，导致 FreeRTOS 的 `heap_4` 迅速耗尽并碎片化"
        },
        {
          "key": "C",
          "text": "把结构体成员全部改成 `static` 即可消除按值传参栈拷贝，无需修改函数形参类型"
        },
        {
          "key": "D",
          "text": "两层值传参单次耗 1280B 栈空间，叠加中断和库调用极易爆栈，应改传 `const *`"
        }
      ],
      "answer": "D",
      "explanation": "结构体按值传参在 B 里语法完全合法，但代价极高：每调用一层，编译器都要在当前任务栈上划出 640 字节空间并执行一次 640 字节拷贝！两层调用直接吃掉 1280 字节，你的 FreeRTOS 任务总共才 2048 字节栈，再叠加上 `snprintf`（很吃栈！）和随时可能进来的外设中断压栈，极易瞬间踩穿任务栈触发 `vApplicationStackOverflowHook` 或 HardFault！改成传常量指针 `void ui_render(const weather_info_t *info)` 后，每层只需 4 字节（甚至直接走 `R0` 寄存器 0 栈开销），既快又省栈，还能靠 `const` 防止渲染函数误改数据。\n\nA 错在 C89 起就支持结构体值传参；B 错在值传参走的是栈不是堆；C 错在 C 语言结构体成员根本不允许加 `static`（那是 C++ 的语法）。"
    },
    {
      "id": "v2-c-ree-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "可重入",
        "线程安全",
        "死锁",
        "中断"
      ],
      "question": "关于“可重入函数（Reentrant）”与“线程安全函数（Thread-Safe）”的关系，下列判断最严谨的是？",
      "options": [
        {
          "key": "A",
          "text": "线程安全必可重入；而可重入函数因不加锁，在多核或多任务抢占时必然发生数据错乱"
        },
        {
          "key": "B",
          "text": "可重入必线程安全；但靠互斥锁实现的线程安全通常不可重入，被同流中断重入会死锁"
        },
        {
          "key": "C",
          "text": "只要函数内部不调用 `malloc` 申请堆内存，就天然同时满足可重入与线程安全特性"
        },
        {
          "key": "D",
          "text": "两者完全等价：只要函数内用互斥锁保护了全局变量，就同时满足线程安全与可重入"
        }
      ],
      "answer": "B",
      "explanation": "这是区分“背过概念”和“真正懂嵌入式并发”的黄金试金石：**可重入**要求函数在执行到任意一条指令被中断（或信号、递归）打断，并在同一线程里再次进入该函数时依然完全正确——它只操作自己的栈上局部变量或调用者各自传入的内存，不依赖任何共享静态状态和不可重入锁，因此**可重入必然线程安全**。反过来，一个操作全局缓存、靠普通非递归互斥锁保证线程安全的函数，在多任务间确实安全；但如果任务 A 刚拿了锁还没释放，就被中断（或 Linux 信号处理函数）打断并再次调用它，中断再去等同一把锁，就会当场把自己锁死！\n\nD 和 A 把包含关系搞反了；C 忽略了共享全局变量和 `static` 局部变量同样会破坏可重入性。"
    },
    {
      "id": "v2-c-ree-2",
      "category": "C语言核心",
      "type": "multiple",
      "difficulty": 3,
      "tags": [
        "可重入",
        "FreeRTOS",
        "ISR",
        "static",
        "strtok"
      ],
      "question": "在 STM32 + FreeRTOS 工程中，一个工具函数会被多个任务及定时器回调并发调用。下列哪些实现细节会破坏该函数的可重入性？（多选）",
      "options": [
        {
          "key": "A",
          "text": "内部调用标准 C 库函数 `strtok()` 切分 AT 指令回复字符串"
        },
        {
          "key": "B",
          "text": "只使用函数栈上的局部变量和调用者各自传入的输出缓冲区指针"
        },
        {
          "key": "C",
          "text": "直接修改文件级全局变量 `g_parse_idx` 且未做隔离"
        },
        {
          "key": "D",
          "text": "函数内使用 `static char tmp[32];` 拼接字符串并返回其地址"
        }
      ],
      "answer": [
        "A",
        "C",
        "D"
      ],
      "explanation": "判断可重入性的核心就看一点：**函数是否依赖跨调用共享的可变状态**。D 里的 `static` 局部数组在 `.bss` 里全程序只有一份，任务 1 刚拼完一半切到任务 2，数据立刻被覆写污染；A 里的 `strtok()` 底层恰恰藏了一个内部静态指针记录上次切到哪儿，是 C 标准库最著名的不可重入函数之一；D 裸改全局变量同样会被并发踩踏。只有 B 把全部状态严格限定在各自独立的任务栈和调用者私有缓冲区内，满足可重入与线程安全。"
    },
    {
      "id": "v2-c-ree-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "strtok",
        "strtok_r",
        "可重入",
        "FreeRTOS",
        "ESP32"
      ],
      "question": "在你的 FreeRTOS 天气时钟里，网络任务解析 ESP32 串口回复，同时调试命令任务也在解析串口输入。两个任务都使用了 `strtok(buf, \",\")`，压力测试时偶发解析出对方任务的半截字段。最准确的根因和修法是？",
      "options": [
        {
          "key": "A",
          "text": "FreeRTOS 两个任务不能同时调用同一个标准库代码段，必须把 `strtok` 复制两份改名分别调用"
        },
        {
          "key": "B",
          "text": "`strtok` 内部用静态指针保存上次扫描位置导致多任务串扰，应改用带调用者状态指针的 `strtok_r` 或手写无状态扫描"
        },
        {
          "key": "C",
          "text": "`strtok` 每次调用都会动态 `malloc` 新子串，改用更大的 `heap_4` 总堆空间就能消除串扰"
        },
        {
          "key": "D",
          "text": "`strtok` 会修改静态常量区的分隔符 `\",\"`，只需把分隔符改成栈上局部数组 `char d[] = \",\";` 即可解决"
        }
      ],
      "answer": "B",
      "explanation": "`strtok(NULL, \",\")` 之所以传 `NULL` 还能接着往下切，是因为 C 库内部悄悄维护了一个全局/静态指针 `save_ptr`。任务 1 切到一半发生 FreeRTOS 时间片轮转或高优先级抢占，任务 2 调用 `strtok(buf2, \",\")` 直接把那个全局 `save_ptr` 改指到 `buf2` 了；等任务 1 恢复再调 `strtok(NULL, \",\")`，顺手就把任务 2 的缓冲区切了出来！标准解法是换用 POSIX 可重入版 `strtok_r(buf, \",\", &saveptr)`（每个任务用自己栈上的 `char *saveptr`），或在嵌入式小系统里用 `strchr` 手写 10 行无状态游标扫描（顺便连 `strtok` 修改原字符串填 `'\\0'` 的副作用也一起规避了）。\n\nD 错在 `strtok` 改的是第一个参数 `buf` 不是分隔符；A 错在只读代码段 `.text` 本来就可安全共享执行，冲突的是可变静态数据；C 错在 `strtok` 不调用 `malloc`。"
    },
    {
      "id": "v2-c-wek-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "弱符号",
        "强符号",
        "链接器",
        "HAL库"
      ],
      "question": "在 GCC / Keil（ARMCC/ARMCLANG）链接多个 `.o` 目标文件时，关于强符号（普通定义的函数/已初始化全局变量）与弱符号（`__attribute__((weak))` / `__weak`）的链接决议规则，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "同时存在一个强符号和一个同名弱符号时，链接器直接报重定义错误并中止构建"
        },
        {
          "key": "B",
          "text": "同时存在一个强符号和一个同名弱符号时，链接器优先选用强符号并静默忽略弱符号"
        },
        {
          "key": "C",
          "text": "同时存在两个同名强符号函数时，链接器会自动选择代码体积更小的那个函数"
        },
        {
          "key": "D",
          "text": "弱符号函数不会被编进目标文件，只有在主程序显式用 `extern __weak` 调用时才会生成指令"
        }
      ],
      "answer": "B",
      "explanation": "弱符号机制是 STM32 HAL 库与启动文件（`startup_stm32f407xx.s` 里的所有 `Default_Handler` 中断服务函数）能够让你“按需覆写、不写也不报错”的核心支撑：链接器遇到**同名一强一弱**时，无条件采用你写的强符号，把库里默认空的弱符号替换掉；遇到**两个同名强符号**则必须报 `multiple definition` 错误；若只有弱符号没有强符号，就兜底使用弱符号。\n\nA 和 C 把规则完全记反；D 错在弱符号在编译期照样会生成正常函数指令，只是符号表属性标成了 `WEAK`。"
    },
    {
      "id": "v2-c-wek-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "弱符号",
        "HAL回调",
        "SPI",
        "DMA",
        "排错"
      ],
      "question": "在 STM32F407 天气时钟中，你为 SPI2+DMA1 刷屏写了一个完成回调函数来释放二值信号量，却不小心把名字拼成了 `void HAL_SPI_TxCompleteCallback(SPI_HandleTypeDef *hspi)`（HAL 库真名为 `HAL_SPI_TxCpltCallback`）。编译下载过程零错误零警告，但显示任务永远卡死在等待信号量上。最根本的原因是？",
      "options": [
        {
          "key": "A",
          "text": "拼错名字的函数被链接器自动降级为弱符号，在运行期会被 FreeRTOS 调度器跳过执行"
        },
        {
          "key": "B",
          "text": "HAL 原生回调是 `__weak` 空实现，拼错名未覆盖弱符号，DMA 中断实际执行了空函数"
        },
        {
          "key": "C",
          "text": "DMA 中断上下文严格禁止释放 FreeRTOS 二值信号量，因此无论是否拼对都会永久死锁"
        },
        {
          "key": "D",
          "text": "编译器检测到回调名不符合 HAL 规范，自动禁用了 SPI2 的 DMA 传输完成中断使能位"
        }
      ],
      "answer": "B",
      "explanation": "这是用 STM32 HAL 库或写中断服务函数（比如把 `TIM2_IRQHandler` 拼成 `TIM2_IRQHander`）时最气人的无声陷阱：因为 HAL 库已经提供了一个 `__weak void HAL_SPI_TxCpltCallback(...) {}` 空函数兜底，当你把名字拼错一个字母时，你的函数只是个没人调用的孤儿强符号，链接器一点都不会报 `undefined reference`，而是乖乖把 DMA 中断挂到了那个空的弱回调上！结果信号量永远没人 `xSemaphoreGiveFromISR()`，显示任务无限期阻塞。排查这类问题最直接的一招就是打开 `.map` 文件搜一下目标回调名，一眼就能看清它到底链接到了你自己的 `.o` 还是 `stm32f4xx_hal_spi.o`。\n\nD 和 A 纯属虚构；C 错在中断里调用 `xSemaphoreGiveFromISR` 正是你简历里实现零轮询刷屏的标准做法。"
    },
    {
      "id": "v2-c-wek-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "弱符号",
        "静态库",
        "链接器",
        "归档"
      ],
      "question": "某项目把板级覆写的 `HAL_MspInit()`（强符号）和几个未直接被 `main.c` 调用的模块一起打包进了静态库 `libbsp.a`。链接完成后却发现程序执行的依然是 HAL 库里的 `__weak HAL_MspInit()` 空函数。最可能的原因及修法是？",
      "options": [
        {
          "key": "A",
          "text": "静态库按需提取：符号已被弱符号满足时不拉取 `.a` 中 `.o`，须用 `--whole-archive`"
        },
        {
          "key": "B",
          "text": "只要把 `libbsp.a` 挪到链接命令行的最末尾，`ld` 就会自动用库内函数覆盖前面的弱符号"
        },
        {
          "key": "C",
          "text": "静态库里的所有函数在打包时都会被 `ar` 工具强制转为弱符号，链接期无法覆写其他符号"
        },
        {
          "key": "D",
          "text": "静态库 `.a` 不能存放任何强符号函数，所有强符号覆写必须写成 `.so` 动态库才能生效"
        }
      ],
      "answer": "A",
      "explanation": "这道题直接把普通开发者和真正懂 GNU ld/Keil 链接机制的嵌入式工程师拉开差距：直接传给链接器的 `.o` 文件会**全部**参与链接，所以其中的强符号一定能干掉弱符号；但静态库 `.a` 本质只是 `.o` 的集合包，链接器只在**当前还存在未解析（Undefined）符号**时，才去 `.a` 里把定义该符号的那个 `.o` 提取出来！如果 `HAL_MspInit` 在前面已经被 HAL 库里的 `__weak` 定义满足了（不再是 Undefined），链接器扫到 `libbsp.a` 时压根不会把只含 `HAL_MspInit` 的那个 `.o` 拉进最终镜像！工程修法：要么不把覆写回调打进普通静态库（直接以 `.o` 参与链接），要么对该库加链接参数 `-Wl,--whole-archive libbsp.a -Wl,--no-whole-archive`。\n\nD 和 C 违背基本工具链事实；B 恰恰说反，放在最末尾如果前面已经被弱符号满足，同样不会被拉取。"
    },
    {
      "id": "v2-c-pre-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "预编译",
        "字符串化",
        "宏展开",
        "代码推演"
      ],
      "question": "在固件版本号拼接代码中定义了如下宏，运行 `printf(\"%s %s\", STR(VER), XSTR(VER));` 的输出结果是？\n```c\n#define VER 104\n#define STR(x)  #x\n#define XSTR(x) STR(x)\n```",
      "options": [
        {
          "key": "A",
          "text": "`VER 104`"
        },
        {
          "key": "B",
          "text": "`104 VER`"
        },
        {
          "key": "C",
          "text": "`104 104`"
        },
        {
          "key": "D",
          "text": "`VER VER`"
        }
      ],
      "answer": "A",
      "explanation": "记住 C 预处理器一条铁律：**遇到 `#`（字符串化）或 `##`（记号拼接）的宏形参，预处理器不会先对实参做二次宏展开，而是直接按字面名处理**！因此 `STR(VER)` 直接把字面记号 `VER` 变成字符串 `\"VER\"`。而 `XSTR(VER)` 的替换体 `STR(x)` 中没有 `#` 或 `##`，所以预处理器先展开实参 `VER → 104`，再调用 `STR(104)` 得到 `\"104\"`。写嵌入式日志宏打印行号 `XSTR(__LINE__)` 或把芯片型号宏拼进引脚寄存器名时，双层间接宏是必用套路。"
    },
    {
      "id": "v2-c-pre-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "条件编译",
        "ifdef",
        "宏拼接",
        "代码推演"
      ],
      "question": "工程配置文件 `config.h` 中写了 `#define ENABLE_LOG 0`。在另一处代码里分别写了以下两段条件编译，哪几段会被编译进最终固件？\n```c\n#ifdef ENABLE_LOG\n    log_a();\n#endif\n\n#if ENABLE_LOG\n    log_b();\n#endif\n```",
      "options": [
        {
          "key": "A",
          "text": "仅 `log_a()` 会被编译，`log_b()` 不会，因为 `#ifdef` 只检查宏是否定义过而不看其真假值"
        },
        {
          "key": "B",
          "text": "`log_a()` 和 `log_b()` 都不会被编译，因为宏值明确为 `0`"
        },
        {
          "key": "C",
          "text": "仅 `log_b()` 会被编译，`log_a()` 不会，因为 `#ifdef` 要求宏值必须非零才算生效"
        },
        {
          "key": "D",
          "text": "`log_a()` 和 `log_b()` 都会被编译，因为 `0` 在预处理阶段按非空字符处理"
        }
      ],
      "answer": "A",
      "explanation": "这是项目裁剪功能模块（比如关闭串口调试日志、切换调试/发布版本）时最容易翻车的细节：`#ifdef MACRO` 等价于 `#if defined(MACRO)`，**只关心这个宏名存不存在，哪怕你把它定义成 `0`，它依然算“已定义”，条件为真！**所以 `log_a()` 被编译进去了，而 `#if ENABLE_LOG` 会计算表达式 `0` 的真假，为假跳过 `log_b()`。因此像 `FreeRTOSConfig.h` 里的 `configUSE_TIMERS 1/0` 一律采用 `0/1` 开关并配合 `#if (configUSE_TIMERS == 1)`，而绝不混用 `#ifdef`。"
    },
    {
      "id": "v2-c-pre-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "error指令",
        "条件编译",
        "Bootloader",
        "编译期防护"
      ],
      "question": "在你的 STM32F407 Bootloader 与 APP 共用协议头文件 `ota_cfg.h` 中，加入了下面预处理指令：\n```c\n#if (BOOT_SIZE_KB + APP_SIZE_KB) > 512\n#error \"Flash partition exceeds STM32F407VET6 512KB limit!\"\n#endif\n```\n这种写法相比在 `main()` 运行期用 `if` 打印串口报错，最核心的工程价值是？",
      "options": [
        {
          "key": "A",
          "text": "`#error` 在预处理阶段直接中止编译并报错，零代码体积开销，把配置错误拦截在烧录前"
        },
        {
          "key": "B",
          "text": "`#error` 可以在编译期自动计算 `sizeof(struct)` 的值，因此可以完全替代 `_Static_assert`"
        },
        {
          "key": "C",
          "text": "`#error` 仅发出一条编译警告，仍会继续生成 `.bin` 文件方便开发者调试分区大小"
        },
        {
          "key": "D",
          "text": "`#error` 会在单片机运行越界时自动触发系统软件复位，防止擦坏 Bootloader 扇区"
        }
      ],
      "answer": "A",
      "explanation": "嵌入式固件发布最怕“配置改错却正常编出 `.bin`，烧到板子上才变砖”。`#error` 是标准 C 预处理指令，一旦条件命中就在编译最前端直接硬中断构建并打印你写的清晰提示，既不占 1 字节 Flash/RAM，又绝对不会流出坏固件。\n\nD 和 C 错在 `#error` 是编译期硬错误（不会生成目标文件，更不是运行期复位）；B 是一个非常精准的边界陷阱——预处理器运行在编译器之前，**`#if` 根本不认识 `sizeof` 和 C 类型**！想在编译期校验结构体大小（比如保证协议帧头严格等于 16 字节），必须用 C11 的 `_Static_assert(sizeof(hdr_t) == 16, \"...\")`。"
    },
    {
      "id": "v2-c-ub-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "未定义行为",
        "有符号溢出",
        "编译器优化",
        "O2"
      ],
      "question": "某安全检查函数写成 `int check_overflow(int x) { return (x + 1) > x; }`，期望在 `x == INT_MAX` 时因溢出回绕返回 `0`。但在 GCC `-O2` 下查看反汇编，发现整个函数被优化成直接 `MOV r0, #1; BX lr`（恒返回 1）。最根本的原因是？",
      "options": [
        {
          "key": "A",
          "text": "ARM 硬件 ALU 在计算 `INT_MAX + 1` 时会自动饱和截断为 `INT_MAX`，不会回绕为负数"
        },
        {
          "key": "B",
          "text": "GCC `-O2` 存在严重代码生成缺陷，遇到有符号加法就必须加 `-O0` 关闭全部优化"
        },
        {
          "key": "C",
          "text": "`x + 1` 会自动提升为 64 位 `long long` 计算，因此数学上绝不会发生 32 位溢出"
        },
        {
          "key": "D",
          "text": "有符号整数溢出在 C 标准中属未定义行为，编译器据此假设合法程序绝不溢出，故恒判 `(x + 1) > x` 为真"
        }
      ],
      "answer": "D",
      "explanation": "理解未定义行为（UB）最核心的一句话：**UB 不是“按硬件补码自然回绕”，而是编译器被授予了“假设这件事永远不会发生”的尚方宝剑！** 因为在 C 标准里有符号溢出是 UB，GCC `-O2` 推理道：“既然合法程序里 `x + 1` 绝不溢出，那数学上 `x + 1 > x` 永远为真，直接返回常数 1 省掉加法和比较指令！” 正确的无 UB 溢出检查写法必须先减后比：`if (x > INT_MAX - 1)`，或者使用无符号整型算术（无符号溢出按模 `2^N` 回绕是标准严格定义的）。\n\nA 错在普通 ARM `ADD` 指令不饱和（饱和需专门 `QADD` 指令）；B 错在这是编译器完全合乎 ISO C 标准的合法优化；C 错在 `int + int` 结果仍是 `int`，不会升到 64 位。"
    },
    {
      "id": "v2-c-ub-2",
      "category": "C语言核心",
      "type": "multiple",
      "difficulty": 3,
      "tags": [
        "未定义行为",
        "无符号回绕",
        "有符号溢出",
        "越界"
      ],
      "question": "下列 C 语言操作中，属于 ISO C 标准规定的未定义行为（UB）的有？（多选）",
      "options": [
        {
          "key": "A",
          "text": "`int *p = NULL; int v = *p;`（解引用空指针）"
        },
        {
          "key": "B",
          "text": "`int a[4] = {0}; a[4] = 1;`（数组越界写）"
        },
        {
          "key": "C",
          "text": "`uint32_t u = 0; u--;`（无符号整型下溢）"
        },
        {
          "key": "D",
          "text": "`int x = INT_MAX; x++;`（有符号整型溢出）"
        }
      ],
      "answer": [
        "A",
        "B",
        "D"
      ],
      "explanation": "把 C（无符号回绕）和 D（有符号溢出）放在一起考，是最能检验 C 语言功底的经典对比：ISO C 标准明确规定**无符号整型算术遵循模 `2^N` 运算**，所以 `uint32_t u = 0; u--;` 严格、确定地等于 `0xFFFFFFFFU`，**绝不是 UB**（我们在 STM32 的 SysTick 超时回绕判别里恰恰依赖这一标准保证）。而数组越界写（B）、有符号整型溢出（D）、解引用空指针（A）全部是标准的未定义行为。"
    },
    {
      "id": "v2-c-ub-3",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "未定义行为",
        "空指针",
        "编译器优化",
        "死代码消除"
      ],
      "question": "在解析传感器消息队列数据时写出下面代码，代码审查时资深工程师指出在 GCC `-O2` 下第 3 行的空指针保护会被编译器整行删除：\n```c\nvoid handle_msg(const sensor_msg_t *msg) {\n    uint8_t id = msg->id;      // 第 2 行\n    if (msg == NULL) return;   // 第 3 行\n    dispatch(id, msg);\n}\n```\n编译器敢删除 `if (msg == NULL)` 的底层逻辑依据是？",
      "options": [
        {
          "key": "A",
          "text": "`msg->id` 是 `uint8_t` 单字节读取，ARM 平台读地址 `0x00000000` 不会崩溃，故无需判空"
        },
        {
          "key": "B",
          "text": "形参带 `const` 修饰时编译器默认保证调用者不可能传入 `NULL` 指针"
        },
        {
          "key": "C",
          "text": "只有把 `msg` 定义为全局指针时 `if (msg == NULL)` 才有效，局部形参判空会被 `-O2` 忽略"
        },
        {
          "key": "D",
          "text": "第 2 行已解引用 `msg`，编译器按“不发生空指针 UB”推导出 `msg` 必非空，故将第 3 行判为死代码消除"
        }
      ],
      "answer": "D",
      "explanation": "这是 Linux 内核历史上真实引发过提权漏洞（CVE-2009-1897）的经典 UB 连锁反应！在 STM32 上这个问题甚至更隐蔽：因为 STM32 的 `0x00000000` 地址通常映射到了 Flash 向量表（不是非法地址！），读 `msg->id` 当场竟然不会 HardFault，反而把向量表首字节读了出来；结果到了第 3 行，你以为能靠 `if (msg == NULL)` 拦住，但 GCC `-O2` 早就因为第 2 行的解引用推导“若代码合法则 `msg` 绝不可能为 `NULL`”，把第 3 行直接删得一干二净！铁律：**任何指针必须先判空，再解引用**，顺序一步都不能颠倒。\n\nB 和 C 纯属误解；A 恰恰点出了 STM32 上读地址 0 不立即崩溃的可怕之处，但这绝不是无需判空的理由，反而让 Bug 更隐蔽。"
    },
    {
      "id": "v2-c-inl-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "inline",
        "宏定义",
        "函数调用",
        "编译器优化"
      ],
      "question": "在 STM32 底层驱动中，对比 `static inline` 内联函数与 `#define` 带参宏函数，下列说法最准确的是？",
      "options": [
        {
          "key": "A",
          "text": "`inline` 具备严格的类型检查且实参只求值一次，但是否真正展开最终由编译器综合权衡决定"
        },
        {
          "key": "B",
          "text": "`#define` 宏函数在 `-O2` 下执行效率一定高于 `inline`，因为宏展开永远不消耗寄存器"
        },
        {
          "key": "C",
          "text": "`inline` 函数不能被调试器下断点单步跟踪，而 `#define` 宏函数支持逐行源码级断点调试"
        },
        {
          "key": "D",
          "text": "`inline` 强制编译器必须原地展开代码，绝不会生成函数调用指令 `BL`"
        }
      ],
      "answer": "A",
      "explanation": "`inline` 只是给编译器的“强烈建议”而非死命令——如果函数体过大、包含递归或开启了 `-O0` 调试优化，编译器完全可以拒绝内联，照常生成普通函数调用。即便如此，在需要小函数零开销封装（如 `static inline uint16_t swap16(uint16_t v)` 或 CMSIS 里的 `__enable_irq()`）时，它比宏函数安全得多：有完整参数类型检查、实参只计算一次（无 `MAX(x++, y++)` 副作用），还能在调试时像普通函数一样查变量和打断点。\n\nD 把“建议”当成了强制；B 错在展开后两者机器码完全等价，并不存在宏更快；C 把两者的调试体验说反了。"
    },
    {
      "id": "v2-c-inl-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "inline",
        "static",
        "头文件",
        "C99",
        "链接错误"
      ],
      "question": "在公共头文件 `ringbuf.h` 中写了一个辅助函数 `inline uint16_t rb_mask(uint16_t i) { return i & 0xFFU; }`（未加 `static`），结果在 `-O0` 调试编译时链接器报错 `undefined reference to 'rb_mask'`。最直接的根因与标准写法是？",
      "options": [
        {
          "key": "A",
          "text": "头文件里禁止出现任何函数体，必须把 `inline` 函数放进 `.c` 再在 `.h` 用 `extern` 声明"
        },
        {
          "key": "B",
          "text": "C99 裸 `inline` 不生成外部定义，未内联时找不到实体，头文件应写 `static inline`"
        },
        {
          "key": "C",
          "text": "仅在 `-O2` 下才需要写 `static inline`，`-O0` 下删掉 `inline` 直接放头文件就不会报错"
        },
        {
          "key": "D",
          "text": "`rb_mask` 缺少 `volatile` 修饰导致编译器在 `-O0` 调试模式下把它当作空宏直接删除"
        }
      ],
      "answer": "B",
      "explanation": "这是 C99 `inline` 规则最著名的坑：不带 `static` 的 `inline` 定义被称为“内联定义”，编译器如果决定展开（如 `-O2`）就没事；一旦在 `-O0` 调试模式下选择不展开而生成 `BL rb_mask` 调用指令，它就指望别的某个 `.c` 里有一份 `extern inline` 外部实体——你没写，链接器立刻报 `undefined reference`！如果全盘删掉 `inline` 直接放头文件（C 项），多文件包含又会立刻报 `multiple definition`！唯一一劳永逸的嵌入式头文件标准写法就是 **`static inline`**（既有内部链接防多文件冲突，未内联时本 `.o` 也自带实体，绝不报未定义错）。\n\nA 错在放 `.c` 里就彻底失去了跨文件内联展开的意义；D 纯属杜撰。"
    },
    {
      "id": "v2-c-enm-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "enum",
        "宏定义",
        "调试",
        "状态机"
      ],
      "question": "在你的天气时钟 UI 三页状态机里，用 `enum` 定义页面编号相比用一组 `#define PAGE_xxx` 宏常量，下列哪项是 `enum` 独有的工程优势？",
      "options": [
        {
          "key": "A",
          "text": "`enum` 可以定义浮点数和字符串常量，而 `#define` 只能定义整型常量"
        },
        {
          "key": "B",
          "text": "`enum` 变量在 RAM 中自动压缩为 1 比特存储，比 `#define` 搭配 `uint8_t` 节省 8 倍内存"
        },
        {
          "key": "C",
          "text": "`enum` 常量在编译期保留符号信息，Keil/GDB 调试时能直接显示枚举名而非裸数字，且支持 `switch` 漏项告警"
        },
        {
          "key": "D",
          "text": "`enum` 在运行期自动做越界拦截，给枚举变量赋非法整数值会直接触发编译失败"
        }
      ],
      "answer": "C",
      "explanation": "`#define` 在预处理阶段就被抹掉换成了冷冰冰的数字 `0, 1, 2`，调试器里只能看到 `cur_page = 2`，还得回头翻头文件查 2 是哪一页；而 `enum` 的名字保留到编译调试符号（DWARF）里，Keil Watch 窗口和 GDB 直接显示 `PAGE_SENSOR`！同时在 GCC/Clang 下开启 `-Wswitch`，如果你往 `enum` 新增了第 4 个页面却忘了在 `switch (page)` 里补分支，编译器直接给你弹告警防漏改。\n\nB 错在 C 变量最小寻址单位是 1 字节；C 刚好说反，`enum` 只能是整型常量，`#define` 啥都能替；D 错在 C 语言的 `enum` 类型检查较宽松，赋非法整数通常只给警告甚至不报错（C++ `enum class` 才严格拦截）。"
    },
    {
      "id": "v2-c-enm-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "enum",
        "sizeof",
        "协议帧",
        "跨平台"
      ],
      "question": "定义枚举如下：\n```c\ntypedef enum {\n    UI_CLOCK = 0,\n    UI_WEATHER = 2,\n    UI_SENSOR,\n    UI_MAX\n} ui_page_t;\n```\n关于 `UI_SENSOR`、`UI_MAX` 的值以及把 `ui_page_t` 直接作为 Bootloader 串口通信协议结构体字段的风险，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "值为 3 和 4；`sizeof` 由编译器决定（可为 1B 或 4B），跨平台协议应改用 `uint8_t`"
        },
        {
          "key": "B",
          "text": "值为 3 和 4；`sizeof` 在任何 32 位平台上都固定为 1 字节，与 Python 上位机天然对齐"
        },
        {
          "key": "C",
          "text": "值为 1 和 2；`sizeof` 在 ISO C 中强制固定为 4 字节，可直接放入跨平台串口协议帧"
        },
        {
          "key": "D",
          "text": "枚举中间跳过 `1` 会直接导致编译报错，标准要求枚举成员必须从 0 开始严格连续递增"
        }
      ],
      "answer": "A",
      "explanation": "未显式赋值的枚举成员会在前一个成员基础上自动 `+1`，所以 `UI_SENSOR = 3`、`UI_MAX = 4`。真正容易在工程里踩大雷的是**把 `enum` 直接塞进板端与上位机的通信结构体**：ISO B 只规定枚举变量底层类型“足以容纳全部枚举值”，Keil ARMCC 默认按最小整型（这里仅占 **1 字节**），而 GCC 默认占 **4 字节**（加 `-fshort-enums` 又变 1 字节）！你用 Python 上位机给 STM32 Bootloader 发包时，如果固件结构体里混进了 `enum`，换个编译选项结构体总长度就变了，帧解析瞬间全错位。铁律：**协议帧结构体里一律用固定宽度整型 `uint8_t`/`uint16_t`/`uint32_t`**，只在业务代码变量里用 `enum`。\n\nC 和 B 都误以为 `sizeof(enum)` 是跨工具链固定值；D 错在枚举允许任意跳号甚至多个成员同值。"
    },
    {
      "id": "v2-c-fam-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "柔性数组",
        "C99",
        "sizeof",
        "结构体"
      ],
      "question": "在 C99 协议帧封装中定义了含柔性数组（Flexible Array Member）的结构体：\n```c\ntypedef struct {\n    uint16_t cmd;\n    uint16_t len;\n    uint8_t  payload[];\n} ota_pkt_t;\n```\n在 32 位平台下，关于 `ota_pkt_t` 的规则与 `sizeof(ota_pkt_t)`，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`sizeof(ota_pkt_t)` 为 8 字节，因为 `payload[]` 隐式等价于一个 4 字节的 `uint8_t *` 指针"
        },
        {
          "key": "B",
          "text": "`sizeof(ota_pkt_t)` 为 4 字节，柔性数组不占结构体静态大小，且必须是结构体最后一个成员"
        },
        {
          "key": "C",
          "text": "结构体里可以只包含 `uint8_t payload[];` 这一个成员，此时 `sizeof` 等于 0"
        },
        {
          "key": "D",
          "text": "`payload[]` 可以放在 `cmd` 和 `len` 中间，只要动态分配时按总长度留够空间即可"
        }
      ],
      "answer": "B",
      "explanation": "C99 柔性数组 `uint8_t payload[];` 本质上只是一个紧贴在结构体尾部的**偏移量标签**，本身不占用任何字节，也不存放指针！因此 `sizeof(ota_pkt_t)` 仅包含前面的 `cmd`（2B）+ `len`（2B）= **4 字节**。C99 规定柔性数组必须满足两条硬条件：① 必须是结构体的**最后一个成员**；② 它前面**至少要有一个具名普通成员**（所以 D 非法）。申请带 128 字节负载的包时只需一次性申请 `malloc(sizeof(ota_pkt_t) + 128)`，所有字节紧挨着排在一起。\n\nA 错把柔性数组当成了指针成员；D 违反末尾成员规定，编译直接报错。"
    },
    {
      "id": "v2-c-fam-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "柔性数组",
        "内存连续性",
        "Bootloader",
        "协议帧"
      ],
      "question": "在 Bootloader 串口升级或 FreeRTOS 消息传递中，对比方式一（柔性数组 `struct pkt { uint16_t len; uint8_t data[]; };`）与方式二（指针成员 `struct pkt { uint16_t len; uint8_t *data; };`），方式一的核心工程优势不包括哪一项？",
      "options": [
        {
          "key": "A",
          "text": "支持直接用 `pkt_a = pkt_b;` 结构体赋值，编译器会自动深拷贝整段变长负载"
        },
        {
          "key": "B",
          "text": "可以直接对整块连续内存做 DMA 发送或整包 CRC 计算，省去二次拷贝与指针解引用"
        },
        {
          "key": "C",
          "text": "帧头与负载位于同一块连续内存中，分配和释放都只需一次，降低碎片与忘释风险"
        },
        {
          "key": "D",
          "text": "无需保存额外指针字段，每个报文直接节省一个指针（32 位下 4 字节）的内存开销"
        }
      ],
      "answer": "A",
      "explanation": "选 A（本题找“不包括/错误的优势”）。因为 `sizeof(struct pkt)` 压根不包含柔性数组 `data[]` 的长度，编译器执行 `pkt_a = pkt_b;` 时只会按 `sizeof` 拷贝前面 2 字节的 `len`（甚至在某些编译器直接忽略柔性部分），**绝对不会帮你深拷贝变长 `data` 负载**！复制含柔性数组的对象必须显式 `memcpy(dst, src, sizeof(*src) + src->len)`。\n\nC、B、D 全是柔性数组在通信协议栈、Linux `sk_buff`/驱动数据包和嵌入式消息池里备受青睐的真实原因。"
    },
    {
      "id": "v2-c-bfd-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "位域",
        "跨平台",
        "协议解析",
        "可移植性"
      ],
      "question": "在编写 STM32 固件与 Python/PC 上位机之间的 Bootloader 串口协议帧头时，架构师禁止使用 C 结构体位域（如 `uint8_t ver:4; uint8_t type:4;`）来直接映射线协议字节，建议改用显式移位与掩码。最根本的原因是？",
      "options": [
        {
          "key": "A",
          "text": "结构体位域只能分配在函数栈帧上，无法放进全局结构体或 DMA 接收缓冲区中"
        },
        {
          "key": "B",
          "text": "Cortex-M 内核没有位操作指令，读写结构体位域比手动移位掩码要慢上百倍"
        },
        {
          "key": "C",
          "text": "位域的比特排布方向及跨单元填充属编译器实现定义，换平台或编译器极易错位"
        },
        {
          "key": "D",
          "text": "位域在 C 语言中不支持超过 4 比特的宽度定义，无法满足常见协议字段长度需求"
        }
      ],
      "answer": "C",
      "explanation": "ISO B 把位域（Bit-field）的底层布局几乎全留给了编译器实现定义（Implementation-defined）：第一个位域到底落在 bit0（LSB）还是 bit7（MSB）？跨字节边界时是紧挨着切分还是空出剩余位直接起新字节？不同架构（大端/小端）甚至不同编译器（GCC vs MSVC vs Keil）结果都可能不一样！所以在需要跨芯片/跨上位机互通的通信协议里，最靠谱的做法永远是显式移位掩码（`ver = (hdr >> 4) & 0x0FU; type = hdr & 0x0FU;`），只在纯单机内部省 RAM 标志位时才考虑位域。\n\nD 错在位域宽度只要不超过基类型即可；B 错在编译器底层其实就是把位域翻译成 `UBFX`/`BFI` 或移位掩码指令，速度一样；A 错在位域可放任意存储区（只是不能对位域成员取地址 `&s.ver`）。"
    },
    {
      "id": "v2-c-bfd-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "位域",
        "有符号",
        "符号扩展",
        "代码推演"
      ],
      "question": "运行下面代码段（假设编译器将裸 `int` 位域视为有符号类型，这是 GCC/Keil 的默认行为），输出的结果最可能是？\n```c\nstruct dev_flag {\n    int ready : 1;\n};\nstruct dev_flag f;\nf.ready = 1;\nif (f.ready == 1) printf(\"YES\");\nelse              printf(\"NO:%d\", f.ready);\n```",
      "options": [
        {
          "key": "A",
          "text": "`NO:0`"
        },
        {
          "key": "B",
          "text": "`YES`"
        },
        {
          "key": "C",
          "text": "编译报错：1 比特位域无法赋值为 1"
        },
        {
          "key": "D",
          "text": "`NO:-1`"
        }
      ],
      "answer": "D",
      "explanation": "这是一个让无数人拍案叫绝的坑：**1 个比特的有符号补码整数，这一位本身就是符号位！** 它的取值范围不是 `{0, 1}`，而是 **`{-1, 0}`**！当你执行 `f.ready = 1` 把比特 1 存进去后，参与 `f.ready == 1` 比较时，编译器按有符号数对这个 1 比特做**符号扩展**，全 1 扩展成 32 位补码 `0xFFFFFFFF` 也就是 **`-1`**！结果 `-1 == 1` 为假，打印出惊人的 `NO:-1`！工程铁律：**所有标志位域必须显式写 `unsigned int` 或 `uint8_t`/`uint32_t`**，绝不要用裸 `int` 定义位域。\n\nB 忽略了符号位；A 误以为截断成 0；C 错在编译一般只给隐式截断警告甚至静默通过。"
    },
    {
      "id": "v2-c-rst-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "restrict",
        "指针别名",
        "编译器优化",
        "C99"
      ],
      "question": "在 C99 标准中，给函数指针形参加上 `restrict` 修饰（例如 `void vec_add(int *restrict out, const int *restrict a, const int *restrict b, int n)`），它的核心语义和作用是？",
      "options": [
        {
          "key": "A",
          "text": "强制每次通过 `out` 读写都绕过 D-Cache 直达 SRAM，作用与 `volatile` 相反"
        },
        {
          "key": "B",
          "text": "禁止函数内部对指针执行 `out++` 移动操作，效果与 `int * const out` 完全一致"
        },
        {
          "key": "C",
          "text": "向编译器承诺在当前作用域内该指针指向的内存不会通过其他指针别名访问，从而放开寄存器缓存与循环优化"
        },
        {
          "key": "D",
          "text": "在运行期由硬件自动检查三个指针指向的内存是否重叠，重叠时立即触发异常"
        }
      ],
      "answer": "C",
      "explanation": "在没有 `restrict` 时，编译器看到 `out[i] = a[i] + b[i]` 不得不防一手：“万一调用者传的 `out` 和 `a` 指向同一片重叠内存呢？那我每改一次 `out[i]`，下一轮就必须重新从内存读 `a[i]`，不敢把 `a` 提前加载到寄存器或做 SIMD 向量化！” 加上 `restrict` 后，你以程序员信誉向编译器立下军令状：**这几块内存互不重叠**，编译器就可以放开手脚激进优化（尤其在传感器数字滤波、图像像素批量搬运等紧循环里提升明显）。当然如果违背承诺真的传了重叠内存，就是未定义行为。\n\nD 错在 `restrict` 没有任何运行期检查开销；B 混淆了 `restrict` 和 `const`；A 错在 `restrict` 管的是编译器别名分析而非硬件 Cache。"
    },
    {
      "id": "v2-c-rst-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "restrict",
        "memcpy",
        "memmove",
        "标准库原型"
      ],
      "question": "翻看 C99 标准头文件 `<string.h>` 的函数原型：\n```c\nvoid *memcpy (void *restrict s1, const void *restrict s2, size_t n);\nvoid *memmove(void *s1,          const void *s2,          size_t n);\n```\n为什么 `memcpy` 的两个参数带有 `restrict`，而 `memmove` 明确不带 `restrict`？",
      "options": [
        {
          "key": "A",
          "text": "`memmove` 必须允许 `s1` 与 `s2` 内存重叠（存在指针别名），违背 `restrict` 前提"
        },
        {
          "key": "B",
          "text": "不带 `restrict` 可以让 `memmove` 在多线程并发拷贝时自动获得内核原子锁保护"
        },
        {
          "key": "C",
          "text": "`memmove` 属于 C89 遗留函数，在 C99 标准中已被 `memcpy` 完全取代而不再维护"
        },
        {
          "key": "D",
          "text": "`restrict` 只能修饰按 4 字节对齐的指针，而 `memmove` 需要支持 1 字节非对齐地址"
        }
      ],
      "answer": "A",
      "explanation": "把 C99 标准原型拿出来一对比，你瞬间就把 `restrict`、`memcpy` 和 `memmove` 三个知识点彻底串通了：`memcpy` 用 `restrict` 直接在类型签名层面明文规定“调用者必须保证源和目的不重叠”，换取最高拷贝速度；而 `memmove` 存在的唯一使命就是**安全处理重叠内存搬移**，源和目的天生就可能是别名重叠关系，自然绝对不能加 `restrict`！\n\nC、D、B 都是毫无根据的干扰项——`memmove` 至今都是核心标准函数，且 `restrict` 与对齐或线程锁毫无关系。"
    },
    {
      "id": "v2-c-var-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "可变参数",
        "va_list",
        "默认参数提升",
        "printf"
      ],
      "question": "在 STM32 串口日志封装函数 `void uart_log(const char *fmt, ...)` 中，当调用者向可变参数 `...` 传入 `uint8_t`、`int16_t` 或 `float` 类型的实参时，C 语言在传递前会自动执行什么转换？",
      "options": [
        {
          "key": "A",
          "text": "按原类型字节数紧密压栈，不发生任何类型提升，以节省栈空间"
        },
        {
          "key": "B",
          "text": "全部实参统一转换成 `void *` 指针传递，函数内部再根据格式串反向解引用"
        },
        {
          "key": "C",
          "text": "只有开启硬件 FPU 时 `float` 才会转成 `double`，无 FPU 的 STM32F103 保持 4 字节 `float`"
        },
        {
          "key": "D",
          "text": "发生默认参数提升：小于 `int` 的整型提升为 `int`/`unsigned int`，`float` 自动提升为 `double`"
        }
      ],
      "answer": "D",
      "explanation": "因为 `...` 处没有形参类型声明，C 标准规定所有进入可变参数列表的实参必须经历**默认参数提升（Default Argument Promotions）**：`char`/`uint8_t`/`short` 全部提升为 `int`（若 `int` 装不下则 `unsigned int`），**`float` 一律提升为 8 字节 `double`**！这也顺带解释了为什么 `printf(\"%f\", f)` 里 `%f` 既能打 `float` 又能打 `double`（传进去的其实全是 `double`！），以及为什么在无 FPU 的 STM32F103 上用 `printf(\"%.1f\")` 会瞬间引入庞大的 64 位软浮点库导致 Flash 暴涨好几 KB。\n\nA 忽略了默认参数提升；B 纯属臆造；C 错在默认参数提升是 ISO C 语言标准规定，与芯片有没有硬件 FPU 无关。"
    },
    {
      "id": "v2-c-var-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "可变参数",
        "va_arg",
        "UB",
        "排错"
      ],
      "question": "某自研变参调试函数需要从 `va_list ap` 中依次取出调用者传入的一个 `uint8_t` 和一个 `float` 参数，下面哪组 `va_arg` 写法是唯一合法无未定义行为的？",
      "options": [
        {
          "key": "A",
          "text": "`uint8_t a = (uint8_t)va_arg(ap, int); float b = va_arg(ap, float);`"
        },
        {
          "key": "B",
          "text": "`uint8_t a = va_arg(ap, uint8_t); float b = (float)va_arg(ap, double);`"
        },
        {
          "key": "C",
          "text": "`uint8_t a = va_arg(ap, uint8_t); float b = va_arg(ap, float);`"
        },
        {
          "key": "D",
          "text": "`uint8_t a = (uint8_t)va_arg(ap, int); float b = (float)va_arg(ap, double);`"
        }
      ],
      "answer": "D",
      "explanation": "直接承接上一题的默认参数提升规则：调用方传给 `...` 的 `uint8_t` 在栈/寄存器里实际是按 `int`（4 字节）存的，`float` 是按 `double`（8 字节）存的。如果你在 `va_arg` 里写 `uint8_t` 或 `float`，不仅直接违反 C 标准属未定义行为（GCC 会直接弹警告并在运行期可能产生 `trap` 指令崩溃！），还会把后续参数的偏移全部错位。必须严格按提升后的类型 `va_arg(ap, int)` 和 `va_arg(ap, double)` 取出，再强转回 `uint8_t` 和 `float`；最后别忘了在函数返回前调用 `va_end(ap)`。"
    },
    {
      "id": "v2-c-swc-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "switch",
        "case穿透",
        "局部变量",
        "代码推演"
      ],
      "question": "运行下面代码段后，变量 `res` 的最终值是？\n```c\nint cmd = 1, res = 0;\nswitch (cmd) {\n    case 0: res += 1; break;\n    case 1: res += 2;\n    case 2: res += 4; break;\n    default: res += 8;\n}\n```",
      "options": [
        {
          "key": "A",
          "text": "`14`"
        },
        {
          "key": "B",
          "text": "`2`"
        },
        {
          "key": "C",
          "text": "`6`"
        },
        {
          "key": "D",
          "text": "`10`"
        }
      ],
      "answer": "C",
      "explanation": "`cmd == 1` 命中 `case 1:`，执行 `res += 2` 得 `2`。由于 `case 1` 末尾没有写 `break`，发生**穿透（Fall-through）**，无条件顺流进入 `case 2:`（不再判断 `cmd == 2`），执行 `res += 4` 得 `6`，随后遇到 `break` 跳出整个 `switch`，不再执行 `default`。顺带提一个笔试高频小坑：在 `case` 标签下如果想定义局部变量（如 `case 1: int tmp = 0;`），C89/C99/C11 中标签后不能直接跟声明语句，必须给该分支套一层花括号 `case 1: { int tmp = 0; ... } break;`（直到 C23 才放宽）。"
    },
    {
      "id": "v2-c-swc-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "switch",
        "跳转表",
        "编译器优化",
        "状态机"
      ],
      "question": "在 STM32 协议命令分发（例如 Bootloader 的 20 个连续命令码 `0x00 ~ 0x13`）中，相比 20 层连续 `if-else if`，编译器对密集 `switch-case` 最典型的底层优化是？",
      "options": [
        {
          "key": "A",
          "text": "`switch` 支持直接匹配 `float` 和 `char *` 字符串，比 `if-else` 适用范围更广"
        },
        {
          "key": "B",
          "text": "把所有 `case` 搬运到 SRAM 中并行预取执行，从而彻底消除 CPU 分支预测失败"
        },
        {
          "key": "C",
          "text": "无论 `case` 数值有多稀疏（如 `0x01` 与 `0x8000`），都强制建 32768 项超大表"
        },
        {
          "key": "D",
          "text": "在 `.rodata` 生成索引跳转表（如 ARM `TBB/TBH`），实现近似 `O(1)` 快速分发"
        }
      ],
      "answer": "D",
      "explanation": "对于连续或较密集的整型 `case` 值，ARM GCC/Keil 会生成一张紧凑的只读跳转表（甚至用 Thumb-2 专属的 `TBB`/`TBH` 表分支指令），一次边界检查加一次表项偏移跳转就直达目标分支，时间复杂度 `O(1)`，不用像 `if-else` 链那样最坏比较 20 次！而如果 `case` 数值非常稀疏（比如 `0x01`、`0x100`、`0x8000`），编译器很聪明，会自动退化为二分查找分支树，不会蠢到浪费几十 KB Flash 建空表（故 C 错）。\n\nB 错在单核 MCU 不存在并行跑所有分支；A 错在 C 的 `switch` 条件和 `case` 必须是整型常量表达式，不能用浮点或字符串。"
    },
    {
      "id": "v2-c-neg-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "负数组下标",
        "指针等价",
        "数组访问"
      ],
      "question": "关于 C 语言中下标运算符 `[]` 与负数下标的说法，下列判断完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`a[i]` 等价 `*(a+i)`，只要 `p` 指向数组内部，访问 `p[-1]` 及 `2[a]` 均合法"
        },
        {
          "key": "B",
          "text": "在 C 语言中 `arr[-1]` 和 Python 一样，表示自动回绕取数组 `arr` 的末尾元素"
        },
        {
          "key": "C",
          "text": "`p[-1]` 仅在 `p` 为 `char *` 时合法，其他类型指针使用负下标会导致字节错位"
        },
        {
          "key": "D",
          "text": "C 语言语法严格禁止负数下标，写出 `p[-1]` 会在词法编译阶段直接报错拦截"
        }
      ],
      "answer": "A",
      "explanation": "ISO C 规范把下标运算 `E1[E2]` 直接定义为 `(*((E1) + (E2)))`。因为指针加整数满足交换律，所以 `a[2]`、`*(a + 2)`、`*(2 + a)`、`2[a]` 四者完全等价！同样地，如果指针 `p` 指向数组中间（比如 `p = &buf[3]`），`p[-1]` 就是 `*(p - 1)`，合法地访问 `buf[2]`——这在写滑动窗口滤波或向前回溯前导字节时偶有见到。但如果是数组首地址 `arr[-1]`，那就跑到数组前面越界了，属于未定义行为，**绝不像 Python 那样自动回绕取末尾元素**（B 是典型跨语言混淆陷阱）。"
    },
    {
      "id": "v2-c-neg-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "负数组下标",
        "指针运算",
        "代码推演"
      ],
      "question": "在传感器历史采样缓冲中执行如下代码，变量 `sum` 的值是？\n```c\nint16_t hist[5] = {10, 20, 30, 40, 50};\nint16_t *cur = &hist[3];\nint16_t sum = cur[-2] + 1[cur];\n```",
      "options": [
        {
          "key": "A",
          "text": "`50`"
        },
        {
          "key": "B",
          "text": "`70`"
        },
        {
          "key": "C",
          "text": "`80`"
        },
        {
          "key": "D",
          "text": "`60`"
        }
      ],
      "answer": "B",
      "explanation": "`cur` 指向 `hist[3]`（值为 `40`）：\n- `cur[-2]` 等价于 `*(cur - 2)`，向前退 2 个 `int16_t` 元素，落在 `hist[1]` = **20**；\n- `1[cur]` 等价于 `*(1 + cur)` 即 `cur[1]`，向后进 1 个元素，落在 `hist[4]` = **50**；\n两者相加 `20 + 50 = 70`（全程在 `hist[0..4]` 合法范围内，无越界）。"
    },
    {
      "id": "v2-c-pp2-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "二级指针",
        "指针数组",
        "内存模型"
      ],
      "question": "下列关于二级指针 `T **` 的应用场景中，哪一项属于**错误或不兼容**的用法？",
      "options": [
        {
          "key": "A",
          "text": "向函数传入 `node_t **head`，以便在函数内部直接修改调用者的链表头指针"
        },
        {
          "key": "B",
          "text": "接收静态定义的二维数组 `int matrix[4][4]` 并直接通过 `p[i][j]` 访问元素"
        },
        {
          "key": "C",
          "text": "接收 `main(int argc, char **argv)` 中退化而来的字符串指针数组 `char *argv[]`"
        },
        {
          "key": "D",
          "text": "通过先分配行指针数组、再为每行分别 `malloc` 的方式构建行长可不等的动态二维表"
        }
      ],
      "answer": "B",
      "explanation": "再次和前面二维数组考点前后呼应巩固：指针数组 `char *argv[]` 的元素本身就是指针，退化后类型正好是 `char **`（C、D 均正确）；修改调用者的指针变量需要传指针的地址即 `T **`（A 正确）。唯独静态二维数组 `int matrix[4][4]` 是连续平铺的 16 个 `int`，退化后的类型是**数组指针 `int (*)[4]`** 而不是 `int **`，强行交给 `int **` 访问会直接崩溃！"
    },
    {
      "id": "v2-c-pp2-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "二级指针",
        "链表",
        "Linus风格",
        "代码推演"
      ],
      "question": "Linus Torvalds 曾盛赞下面这段用二级指针删除单链表节点的写法“有好品味（Good Taste）”，它相比用 `prev` + `if (curr == head)` 特判的核心精妙之处在于？\n```c\nvoid list_remove(node_t **head, node_t *target) {\n    node_t **pp = head;\n    while (*pp && *pp != target) {\n        pp = &((*pp)->next);\n    }\n    if (*pp) {\n        *pp = target->next;\n    }\n}\n```",
      "options": [
        {
          "key": "A",
          "text": "`pp` 始终指向持有目标地址的指针槽位（头指针或 `next`），彻底消除头节点分支特判"
        },
        {
          "key": "B",
          "text": "把删除链表的时间复杂度从 `O(n)` 降到 `O(1)`，不需遍历链表即可直接定位 `target`"
        },
        {
          "key": "C",
          "text": "二级指针在摘链时会自动调用 `free(target)` 释放节点内存，防止调用者忘记造成泄漏"
        },
        {
          "key": "D",
          "text": "该写法借助二级指针实现了硬件级无锁原子删除，可直接用于 FreeRTOS 多任务并发修改"
        }
      ],
      "answer": "A",
      "explanation": "把 `pp` 想象成指向“指针变量所在格子”的指针：刚开始 `pp` 指向外部的 `head` 格子；每往后走一步，`pp = &((*pp)->next)` 让 `pp` 改指当前节点里的 `next` 格子。无论要删的 `target` 是第一个节点还是中间节点，找到时 `*pp` 都是指向 `target` 的那个指针本身，一句 `*pp = target->next;` 就能把链表无缝接上，零特判、零 `prev` 空指针边界坑！\n\nB 错在仍需顺序遍历 `O(n)`；C 错在只摘链不 `free`（嵌入式常用静态节点池本来也不 `free`）；D 错在并发修改仍需加锁或临界区保护。"
    },
    {
      "id": "v2-c-mst-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "memset",
        "按字节填充",
        "初始化陷阱",
        "代码推演"
      ],
      "question": "在 32 位系统上运行如下代码，打印出的十六进制结果是？\n```c\nuint32_t arr[4];\nmemset(arr, 1, sizeof(arr));\nprintf(\"0x%08X\", arr[0]);\n```",
      "options": [
        {
          "key": "A",
          "text": "`0x11111111`"
        },
        {
          "key": "B",
          "text": "`0x00000001`"
        },
        {
          "key": "C",
          "text": "`0x00000010`"
        },
        {
          "key": "D",
          "text": "`0x01010101`"
        }
      ],
      "answer": "D",
      "explanation": "`memset(void *s, int c, size_t n)` 压根不管 `arr` 是 `uint32_t` 还是 `float`，它只把参数 `c` 强转成 `unsigned char`（即单字节 `0x01`），然后机械地把从 `arr` 开始的连续 `sizeof(arr)`（16 个）**每一个字节**都刷成 `0x01`！于是 4 个字节拼出一个 `uint32_t` 就是 `0x01010101`（十进制 `16843009`），远远不是 `1`！如果给 `int16_t` 传感器阈值数组用 `memset(th, 1, sizeof(th))` 初始化，实际填进去的是 `257`，极易引发离奇的误报警。\n\nB 误把 `memset` 当成了按元素赋值；A 错把 `0x01` 字节当成了半字节 `0x1`。"
    },
    {
      "id": "v2-c-mst-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "memset",
        "补码",
        "初始化"
      ],
      "question": "对一个 `int32_t buf[32]` 整型数组调用 `memset(buf, val, sizeof(buf))`，当 `val` 分别取哪些值时，数组里每个 `int32_t` 元素的最终数值**恰好等于** `val` 本身？",
      "options": [
        {
          "key": "A",
          "text": "仅当 `val` 为 `0` 时，`-1` 会变成 `0x01010101`"
        },
        {
          "key": "B",
          "text": "当 `val` 为 `0`、`1` 或 `-1` 时均成立"
        },
        {
          "key": "C",
          "text": "仅当 `val` 为 `0` 或 `-1` 时"
        },
        {
          "key": "D",
          "text": "只要 `val` 在 `-128 ~ 127` 单字节范围内均成立"
        }
      ],
      "answer": "C",
      "explanation": "因为 `memset` 把所有 4 个字节刷成相同的低 8 位：当 `val = 0` 时，4 字节为 `0x00000000`，正好是 `0`；当 `val = -1` 时，低 8 位补码是 `0xFF`，4 字节刷成 `0xFFFFFFFF`，在补码表示下恰好就是 **`-1`**！除此之外任意其他值（如 `1` 变 `0x01010101`、`-2` 变 `0xFEFEFEFE = -16843010`）都不会等于 `val` 本身。因此除清零 `0` 和置 `-1`（如表示无效句柄/未初始化索引）外，整型数组初始化一律老老实实用 `for` 循环。"
    },
    {
      "id": "v2-c-snp-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "snprintf",
        "返回值",
        "截断",
        "安全编程"
      ],
      "question": "运行如下代码后，关于 `buf` 中的字符串内容以及 `ret` 的返回值，完全正确的是？\n```c\nchar buf[6];\nint ret = snprintf(buf, sizeof(buf), \"STM32F407\");\n```",
      "options": [
        {
          "key": "A",
          "text": "`buf` 为 `\"STM32F\"`（无 `'\\0'`），`ret` 为 `-1`（表示缓冲区溢出失败）"
        },
        {
          "key": "B",
          "text": "`buf` 为 `\"STM32\"`（含 `'\\0'`），`ret` 为 `5`（实际写入的有效字符数）"
        },
        {
          "key": "C",
          "text": "`buf` 为 `\"STM32\"`（含 `'\\0'`），`ret` 为 `9`（不截断本应写的总字符数）"
        },
        {
          "key": "D",
          "text": "`buf` 保持未初始化，`ret` 为 `0`，因容量不足 `snprintf` 直接拒绝写入"
        }
      ],
      "answer": "C",
      "explanation": "这是 C99 `snprintf` 最关键也最容易被用错的规范细节：`snprintf` 最多只写入 `size - 1` 个字符并在末尾**强制补 `'\\0'`**（所以 `buf` 严格是 `\"STM32\\0\"`，绝不越界），但它的**返回值**不是“实际写了几个字符”，而是**“如果缓冲区足够大，本应写入多少个字符（不含末尾 `'\\0'`）”**！这里 `\"STM32F407\"` 有 9 个字符，所以 `ret == 9`（大于等于 `sizeof(buf)` 就说明发生了截断）。很多工程师正是把 `ret` 误当成实际写入长度（B 项），才在连续拼包时酿成越界大祸！\n\nA 把 `snprintf` 和 `strncpy` 搞混了；D 错在 `snprintf` 会尽量截断写入而非拒绝。"
    },
    {
      "id": "v2-c-snp-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "snprintf",
        "无符号下溢",
        "HTTP拼包",
        "ESP32"
      ],
      "question": "在你的天气时钟里，向 `char req[64]` 连续多次拼接 ESP32 HTTP 请求头，有人写了下面这段“看似安全”的代码：\n```c\nsize_t pos = 0;\npos += snprintf(req + pos, sizeof(req) - pos, \"GET %s HTTP/1.1\\r\\n\", long_url);\npos += snprintf(req + pos, sizeof(req) - pos, \"Host: %s\\r\\n\\r\\n\", host);\n```\n如果第一条 `snprintf` 因 `long_url` 过长发生截断，第二条 `snprintf` 会引发什么严重后果？",
      "options": [
        {
          "key": "A",
          "text": "第二条会自动从 `req[0]` 重新覆盖写入，只是静默丢失了前面的 `GET` 请求行"
        },
        {
          "key": "B",
          "text": "无任何风险，`snprintf` 内部会把剩余空间自动钳位为 0 并安全返回不写入"
        },
        {
          "key": "C",
          "text": "首条返回 `ret>=64` 致 `pos>64`，次条 `64-pos` 无符号下溢成极大值写穿栈"
        },
        {
          "key": "D",
          "text": "第一条发生截断时会返回 `-1`，累加到 `pos` 后导致指针回退越界写 `req[-1]`"
        }
      ],
      "answer": "C",
      "explanation": "直接联动上一题的返回值陷阱与无符号下溢陷阱！假设 `long_url` 很长，第一条 `snprintf` 实际安全停在 64 字节处，但它返回的 `ret` 可能是 `90`！你直接 `pos += 90`，下一行算剩余容量 `sizeof(req) - pos` 即 `(size_t)(64 - 90)`，**无符号下溢成 `4294967270`**！紧接着第二条 `snprintf` 兴高采烈地往 `req + 90` 处狂写 `Host:` 字符串，当场把栈上相邻变量和返回地址 `LR` 踩得粉碎！正确写法必须在每次调用后检查：`int n = snprintf(req + pos, sizeof(req) - pos, ...); if (n < 0 || (size_t)n >= sizeof(req) - pos) { /* 截断或错误处理 */ }`。"
    },
    {
      "id": "v2-c-slm-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "静态局部变量",
        "编译期常量",
        "C与C++差异"
      ],
      "question": "在标准 C 语言（如 Keil/GCC 编译 `.c` 文件）的函数内部，下面哪条局部静态变量初始化语句会直接报编译错误？",
      "options": [
        {
          "key": "A",
          "text": "`static uint32_t s_cnt = 0;`"
        },
        {
          "key": "B",
          "text": "`static uint32_t s_base = 0x08010000U + 4U;`"
        },
        {
          "key": "C",
          "text": "`static const char *s_tag = \"AHT20\";`"
        },
        {
          "key": "D",
          "text": "`static uint32_t s_t0 = HAL_GetTick();`"
        }
      ],
      "answer": "D",
      "explanation": "C 语言里所有静态存储期变量（全局变量和 `static` 局部变量）的初值都是在**编译期算好放进 `.data`/`.bss` 镜像**里的，启动文件上电搬一次就结束了，编译器不会为它生成“首次进入函数时动态运行初始化”的隐藏标志位代码——因此 C 标准强制要求初值必须是**编译期常量表达式**！`HAL_GetTick()` 只能在运行期调用，直接写成 `static uint32_t s_t0 = HAL_GetTick();` 在 `.c` 文件里必报 `initializer element is not constant`（而在 C++ 里这是合法的，且 C++11 起还保证线程安全初始化）。在 D 里要实现运行期只初始化一次，需拆成两步：初值置 `0` + 判标志位赋值。"
    },
    {
      "id": "v2-c-slm-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "静态局部变量",
        "FreeRTOS",
        "竞态条件",
        "初始化"
      ],
      "question": "在 FreeRTOS 天气时钟中，AHT20 和 BH1750 分别由两个不同优先级任务采集，共用一个懒加载函数：\n```c\nvoid i2c_ensure_init(void) {\n    static uint8_t inited = 0;\n    if (!inited) {\n        hal_i2c_init();   // 内部耗时数毫秒，可能发生任务切换\n        inited = 1;\n    }\n}\n```\n这种写法在多任务环境下最危险的隐患是？",
      "options": [
        {
          "key": "A",
          "text": "`static uint8_t inited = 0;` 会把变量放进只读 `.rodata` 段，执行 `inited = 1;` 时会触发 HardFault"
        },
        {
          "key": "B",
          "text": "只要把 `inited = 1;` 挪到 `hal_i2c_init();` 之前写成先置位再初始化，就能彻底解决并发安全问题"
        },
        {
          "key": "C",
          "text": "高优先级任务抢占正在执行 `hal_i2c_init()` 且尚未置 `inited = 1` 的低优先级任务，导致外设被并发重复初始化、寄存器错乱"
        },
        {
          "key": "D",
          "text": "静态局部变量在 FreeRTOS 下每个任务各有一份独立栈副本，导致硬件被必然初始化两次"
        }
      ],
      "answer": "C",
      "explanation": "典型的“检查-再动作（Check-Then-Act）”竞态条件！低优先级任务看到 `inited == 0` 刚跑进 `hal_i2c_init()` 配置了一半引脚和时钟寄存器，还没走到 `inited = 1`，就被高优先级传感器任务抢占——高优先级任务看到 `inited` 依然是 0，也一头扎进 `hal_i2c_init()` 复位重配一遍 I2C 外设，直接把总线搞死锁！注意 **B 选项是极具迷惑性的错误修法**：如果先设 `inited = 1` 再调 `hal_i2c_init()`，高优先级任务看到 `inited == 1` 就直接跳过初始化、**立刻去读写还没初始化完的 I2C 外设**，照样崩溃！嵌入式最佳工程实践是：**在 `vTaskStartScheduler()` 启动调度器之前的单线程 `main()` 里把外设和互斥锁一次性初始化完**，根本不要在多任务里写无锁懒加载。"
    },
    {
      "id": "v2-c-reg-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "register",
        "取地址",
        "编译器优化"
      ],
      "question": "关于 C 语言中的 `register` 存储类关键字，下列说法完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "`register` 修饰的局部变量默认自动清零为 0，在生命周期上与 `static` 局部变量一致"
        },
        {
          "key": "B",
          "text": "现代编译器多忽略其优化建议，但 C 语法依然硬性禁止对 `register` 变量取地址 `&i`"
        },
        {
          "key": "C",
          "text": "`register` 可用于修饰全局变量，以加快中断服务函数访问全局状态标志的速度"
        },
        {
          "key": "D",
          "text": "声明 `register int i;` 会强制 CPU 把 `i` 锁死在 R4 寄存器中，绝不溢出到栈"
        }
      ],
      "answer": "B",
      "explanation": "现代 GCC/Clang/ARMCLANG 的图着色寄存器分配器比人脑聪明得多，基本不听 `register` 的分配建议。但作为 C 语言面试常考的语法边界，必须记住两条硬约束：① **严禁对 `register` 变量取地址 `&i`**（既然语义上它可能在没有内存地址的 CPU 寄存器里，自然不能取内存地址，编译直接报错；C++ 则允许取地址且 C++17 已废弃该关键字）；② **`register` 只能修饰局部自动变量和函数形参**，不能修饰全局变量（C 错），且未初始化时值为栈垃圾值（A 错）。"
    },
    {
      "id": "v2-c-reg-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "auto",
        "C与C++差异",
        "存储类"
      ],
      "question": "对比经典 C 语言（C89/C99/C11）与现代 C++（C++11 及以后）中 `auto` 关键字的含义，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "C 语言中 `auto` 用于声明自动垃圾回收的指针变量，退出函数时自动调用 `free`"
        },
        {
          "key": "B",
          "text": "C89~C11 中 `auto` 表示局部自动存储期（通常省略）；C++11 将其重新定义为编译期类型自动推导"
        },
        {
          "key": "C",
          "text": "C 语言中 `auto` 修饰全局变量表示自动放入 `.bss` 段，C++ 中表示自动在堆上分配并释放"
        },
        {
          "key": "D",
          "text": "两者完全相同，都用于让编译器在编译期根据初始化表达式自动推导变量类型"
        }
      ],
      "answer": "B",
      "explanation": "在传统 C 语言里，函数里写 `int x = 1;` 默认就是 `auto int x = 1;`，所以 `auto` 几乎没人写；C++11 索性废除了这个鸡肋用法，把 `auto` 变成了自动类型推导（如 `auto it = vec.begin();`）——注意最新 C23 也吸收了类似的类型推导，但在目前绝大多数嵌入式 C99/C11 工具链（Keil/STM32CubeIDE）里，`auto x = 1;` 不写类型依然是会报错或退化为旧式隐式 `int` 的。"
    },
    {
      "id": "v2-c-fls-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "stdout缓冲",
        "fflush",
        "printf",
        "串口调试"
      ],
      "question": "在 STM32 串口重定向 `printf`（使用 newlib）或 Linux 终端调试排错时，你在怀疑崩溃的函数前加了一句 `printf(\"enter step 1\");`（末尾没写 `\\n`），结果程序卡死在后面，但串口/终端里连 `enter step 1` 都没打印出来。最常见的原因与解决办法是？",
      "options": [
        {
          "key": "A",
          "text": "串口硬件外设规定必须收到 `0x0A` 换行字节才会把缓存的所有字符一次性发往 TX 引脚"
        },
        {
          "key": "B",
          "text": "`printf` 发现后面存在死循环时，会被编译器提前把前面整句日志当作死代码删除"
        },
        {
          "key": "C",
          "text": "没有 `\\n` 时 `printf` 无法识别字符串结束符 `'\\0'`，导致自身卡死在格式化循环里"
        },
        {
          "key": "D",
          "text": "`stdout` 默认行缓冲，无 `\\n` 数据滞留内存未发送，需加 `\\n`、`fflush` 或关缓冲"
        }
      ],
      "answer": "D",
      "explanation": "这是嵌入式打印日志排 HardFault/死锁时最容易让人“误判崩溃位置”的经典坑！你以为 `enter step 1` 没打出来就说明还没跑到那一行，其实早就跑过去了，只是字符全憋在标准库的 **`stdout` 行缓冲区**里，没遇到 `'\n'` 根本没触发底层 `fputc`/`_write`！结果程序卡死在后面，你却盯着前面一行白查半小时。解决方法有三种：① 日志一律带 `\\n`；② 关键崩溃点前补 `fflush(stdout);`；③ 在 `main()` 开头直接写 `setvbuf(stdout, NULL, _IONBF, 0);` 彻底关闭 `stdout` 缓冲（或者嵌入式直接写无缓冲的串口日志函数）。"
    },
    {
      "id": "v2-c-fls-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "stdout缓冲",
        "fork",
        "Linux",
        "跨知识点"
      ],
      "question": "在 Linux 终端运行下面这段 C 程序（注意 `printf` 末尾没有 `\\n`），终端最终会输出几次 `hi`？\n```c\nint main(void) {\n    printf(\"hi\");\n    fork();\n    return 0;\n}\n```",
      "options": [
        {
          "key": "A",
          "text": "0 次，因为程序退出前没有显式调用 `fflush(stdout)`，用户态缓冲内容被直接丢弃"
        },
        {
          "key": "B",
          "text": "3 次，父进程输出一次、子进程从 `main` 开头重跑输出一次、内核回收时再刷一次"
        },
        {
          "key": "C",
          "text": "1 次，因为 `printf` 早在 `fork()` 调用之前就已经执行完毕并把字符送到终端"
        },
        {
          "key": "D",
          "text": "2 次，因 `\"hi\"` 留在用户态 `stdout` 缓冲里被 `fork()` 复制，父子退出各刷一次"
        }
      ],
      "answer": "D",
      "explanation": "这道题把 C 标准 IO 缓冲机制和 Linux `fork()` 进程复制机制漂亮地串在了一起：由于没加 `\\n`，`\"hi\"` 执行完 `printf` 后并没有写给内核，而是老老实实躺在进程用户态堆上的 `stdout` 缓冲区里。随后 `fork()` 把整个用户态地址空间（包括 `stdout` 缓冲区里还没吐出去的 `\"hi\"`！）完整拷贝了一份给子进程。等到父子进程各自执行 `return 0;` 正常退出时，C 运行时库会自动刷新各自的 `stdout` 缓冲，于是终端蹦出了 **2 次 `hi`**！如果第一行写成 `printf(\"hi\\n\");`（终端行缓冲立刻刷空）或先 `fflush(stdout)`，就只会输出 1 次。\n\nA 错在 `return 0` / `exit()` 会自动刷缓冲（只有 `_exit()` 才不刷直接丢弃）；B 错在 `fork()` 后子进程是从 `fork()` 返回处接着往下跑，不是从 `main` 重跑。"
    },
    {
      "id": "v2-c-fsm-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "状态机",
        "函数指针数组",
        "UI架构",
        "可维护性"
      ],
      "question": "在你的天气时钟三页 UI 交互或 STM32F103 按键消抖与传感器采集流程中，用“函数指针数组 / 状态转移表（表驱动状态机）”替代层层嵌套的 `if-else` 或几百行巨型 `switch`，最核心的架构优势是？",
      "options": [
        {
          "key": "A",
          "text": "函数指针数组会让所有状态函数常驻 CPU 通用寄存器，完全消除函数调用压栈开销"
        },
        {
          "key": "B",
          "text": "把转移规则数据与动作函数解耦，增删状态只需改表和补函数，且分发耗时恒 `O(1)`"
        },
        {
          "key": "C",
          "text": "表驱动状态机天然支持多任务并发读写同一状态变量，无需临界区或互斥锁同步保护"
        },
        {
          "key": "D",
          "text": "表驱动状态机可以自动滤除按键机械抖动毛刺，不再需要 20ms 周期定时采样消抖"
        }
      ],
      "answer": "B",
      "explanation": "当你只有 2 个状态时 `if-else` 很轻快，但一旦业务膨胀到 5 个状态 × 6 种事件（短按/长按/超时/网络成功/采集失败/低电量），嵌套 `if-else` 立刻变成没人敢动的面条代码。表驱动状态机把 `state_table[cur_state][event]` 抽成一张一目了然的 `const` 只读表（直接放 Flash 不占 RAM！），哪个状态收到什么事件跳去哪儿、调哪个回调一眼看全，新增页面或状态只需往表里加一行，开闭原则拉满。\n\nA、D、C 均为脱离实际的错误认知。"
    },
    {
      "id": "v2-c-fsm-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "状态机",
        "函数指针",
        "数组越界",
        "防御性编程"
      ],
      "question": "在状态机驱动代码中写了如下分发函数：\n```c\ntypedef void (*state_fn_t)(void);\nstatic const state_fn_t s_handlers[3] = { on_clock, on_weather, on_sensor };\n\nvoid ui_step(uint8_t page) {\n    s_handlers[page]();\n}\n```\n如果某处逻辑越界或串口命令篡改导致传入 `page = 5`，直接调用 `ui_step(5)` 会发生什么？应如何加固？",
      "options": [
        {
          "key": "A",
          "text": "越界读 Flash 垃圾值当函数地址 `BLX` 跳转致 HardFault，须先判 `page<3` 与非空"
        },
        {
          "key": "B",
          "text": "因 `s_handlers` 带 `const` 修饰，越界下标会被硬件自动取模 `5 % 3 = 2` 路由到末项"
        },
        {
          "key": "C",
          "text": "C 运行时会抛出数组越界异常并自动回退到默认 `s_handlers[0]` 安全执行，不会崩溃"
        },
        {
          "key": "D",
          "text": "只需把 `page` 形参改成 `enum ui_page_t`，编译器就会在运行期自动拦截大于 2 的值"
        }
      ],
      "answer": "A",
      "explanation": "C 语言没有任何运行期数组越界保护！`s_handlers[5]` 会直接从函数指针表后面第 20 字节处（可能是隔壁常量字符串或机器指令）抠出 4 字节垃圾数，然后 CPU 毫不犹豫地 `BLX` 跳过去执行，轻则立刻 HardFault，重则跳到未知合法指令酿成灾难性失控！任何表驱动跳转前都必须写死两道护栏：`if (page >= (sizeof(s_handlers)/sizeof(s_handlers[0])) || s_handlers[page] == NULL) { /* 复位回默认安全页并记错 */ return; }`。\n\nC 和 B 是把高级语言特性安在了裸 C 头上；D 错在 C 枚举底层仍是整数，运行期照样能传进非法值。"
    },
    {
      "id": "v2-c-cof-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "offsetof",
        "结构体偏移",
        "空指针",
        "编译期计算"
      ],
      "question": "经典的求结构体成员偏移量宏写为 `#define MY_OFFSETOF(type, member) ((size_t)&(((type *)0)->member))`。为什么表达式里对空指针 `(type *)0` 使用了 `->member`，却不会在运行期触发空指针解引用崩溃？",
      "options": [
        {
          "key": "A",
          "text": "因为外层紧接着做了取地址 `&`，编译器仅按结构体布局在编译期做常量偏移计算，根本不会生成访问 0 地址的内存读取指令"
        },
        {
          "key": "B",
          "text": "因为 `->` 运算符只读取结构体元数据表而不读取具体内存，无论加不加 `&` 都不会访问 0 地址"
        },
        {
          "key": "C",
          "text": "因为 STM32 的 0 地址映射到 Flash 向量表可读，所以只在 STM32 不崩溃、在 Linux 上运行必报段错误"
        },
        {
          "key": "D",
          "text": "因为强转 `(size_t)` 屏蔽了 CPU 的硬件内存保护异常，使非法访问静默返回偏移值"
        }
      ],
      "answer": "A",
      "explanation": "拆开来看：`(type *)0` 假想把一个 `type` 结构体摆在地址 `0x00000000` 处；既然外层紧跟着取地址 `&`，编译器需要的只是“如果结构体起始在 0，成员 `member` 的地址是多少”，这完全是一个编译期已知的静态偏移常量，所以编译器直接把它折叠成一个立即数（比如 `MOV r0, #8`），压根不生成 `LDR` 访存指令，在 Linux 和 STM32 上都不会解引用 0 地址！工程上直接用 `<stddef.h>` 自带的标准 `offsetof(type, member)`（GCC 下映射到 `__builtin_offsetof`）更规范，还能彻底规避严格标准对 `(type *)0` 的语法争议。\n\nC 错在 Linux 上它照样不访问 0 地址；D 错在类型强转屏蔽不了硬件异常；B 错在如果不加 `&`，直接读 `((type *)0)->member` 必然真正解引用 0 地址。"
    },
    {
      "id": "v2-c-cof-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "container_of",
        "指针算术",
        "Linux驱动",
        "嵌入式链表"
      ],
      "question": "Linux 内核和嵌入式侵入式链表（如 FreeRTOS/RT-Thread 设备对象管理）核心宏 `container_of(ptr, type, member)` 用于通过成员指针 `ptr` 反推外层结构体 `type` 的首地址。下面精简实现中，必须先把 `ptr` 强转成 `(char *)` 再做减法的根本原因是？\n```c\n#define container_of(ptr, type, member) \\\n    ((type *)((char *)(ptr) - offsetof(type, member)))\n```",
      "options": [
        {
          "key": "A",
          "text": "强转成 `char *` 是为了触发大端到小端的字节序自动转换，确保结构体首地址对齐"
        },
        {
          "key": "B",
          "text": "不转成 `char *` 会丢失成员指针 `ptr` 原本的 `const` 或 `volatile` 属性，导致编译失败"
        },
        {
          "key": "C",
          "text": "C 语言规定只有 `char *` 指针才允许做减法运算，其他结构体指针一律禁止减去整数"
        },
        {
          "key": "D",
          "text": "`offsetof` 单位是字节，不先转 `char *`（步长 1B）会按 `sizeof(*ptr)` 倍数扣减算飞"
        }
      ],
      "answer": "D",
      "explanation": "把 `offsetof`、指针步长和驱动框架瞬间打通！`offsetof(type, member)` 算出来的单位是**字节**（比如偏移 12 字节）。假如 `ptr` 是指向某 `uint32_t` 或 `list_head`（8 字节）成员的指针，如果不先强转为步长为 1 字节的 `(char *)`，直接写 `ptr - 12`，C 语言指针算术会往回扣掉 `12 * 8 = 96` 字节，直接飞出十万八千里！先转 `(char *)` 再减 12 字节，就能毫秒不差地退回到宿主结构体的起始地址，最后再强转成 `(type *)` 返回。顺便一提，Linux 内核完整版还会多加一行 `const typeof(((type *)0)->member) *__mptr = (ptr);`，借编译器顺便帮你做一次**类型匹配检查**，防传错成员指针！"
    },
    {
      "id": "v2-c-asr-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "assert",
        "NDEBUG",
        "副作用",
        "发布版本"
      ],
      "question": "在 STM32 固件开发阶段，某程序员为了省代码写了 `assert(aht20_init() == 0);`。结果在 Debug 模式下一切正常，切到 Release 模式（定义了 `-DNDEBUG`）烧录后，AHT20 传感器彻底不工作且 I2C 毫无波形。根本原因是？",
      "options": [
        {
          "key": "A",
          "text": "Release 模式下开启 `-O2` 优化会把 `assert` 内的函数调用重排到 `main()` 末尾才执行"
        },
        {
          "key": "B",
          "text": "Release 模式下的 `assert` 会自动关闭所有 I2C 外设中断，从而阻塞传感器初始化流程"
        },
        {
          "key": "C",
          "text": "定义 `NDEBUG` 后 `assert` 展开为空 `((void)0)`，导致 `aht20_init()` 根本不被调用"
        },
        {
          "key": "D",
          "text": "`assert` 失败时在 Release 模式下会把函数返回值强行改写为 `-1`，导致后续读取全部跳过"
        }
      ],
      "answer": "C",
      "explanation": "翻开 `<assert.h>` 就看明白：当定义了 `NDEBUG` 宏时，标准库直接定义 `#define assert(ignore) ((void)0)`——括号里的整个表达式在预处理阶段就**人间蒸发**了！所以你把真正干活、有副作用的 `aht20_init()` 塞进 `assert()`，Debug 跑得欢，一打 Release 包初始化函数直接没了！铁律：**永远不要在 `assert()` 里放带副作用的表达式**，必须先执行存返回值再断言：`int ret = aht20_init(); assert(ret == 0);`（且发布版对硬件失败仍需走真正的错误恢复/重试分支，而不能只靠断言）。"
    },
    {
      "id": "v2-c-asr-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "Static_assert",
        "编译期断言",
        "协议帧",
        "Bootloader"
      ],
      "question": "在你的 Bootloader 串口升级协议中，规定帧头结构体 `boot_hdr_t` 必须严格占 16 字节。你想在**编译期**就硬性拦截任何意外改动结构体大小的行为，且不消耗 1 字节 Flash/RAM。下面哪种写法能达到目的？",
      "options": [
        {
          "key": "A",
          "text": "`_Static_assert(sizeof(boot_hdr_t) == 16, \"size err\");`"
        },
        {
          "key": "B",
          "text": "`#if sizeof(boot_hdr_t) != 16` 配合 `#error` 中止编译"
        },
        {
          "key": "C",
          "text": "`if (sizeof(boot_hdr_t) != 16) while (1);` 放进初始化里"
        },
        {
          "key": "D",
          "text": "`assert(sizeof(boot_hdr_t) == 16);` 放进 `main` 开头校验"
        }
      ],
      "answer": "A",
      "explanation": "把编译期检查的几兄弟一次分清楚：\n- **B 错**：预处理器运行在编译器解析类型之前，`#if` 根本不认识 `sizeof` 关键字，直接报预处理语法错；\n- **A 对**：C11 引入的 `_Static_assert`（包含 `<assert.h>` 后可写 `static_assert`；老 C89/C99 工程常用负长度数组技巧 `typedef char chk[(sizeof(boot_hdr_t)==16)?1:-1];`）由编译器在编译期校验常量表达式，不满足直接中断编译报错，且 **0 字节运行期代码开销**；\n- **D、C 错**：都是运行期检查（烧进板子跑起来才知道错，且 D 在 Release 下还会被删掉）。"
    },
    {
      "id": "v2-c-flt-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "浮点数",
        "IEEE754",
        "精度比较",
        "光学换算"
      ],
      "question": "你在用 C 语言编写连续变焦镜头焦距与镜组位移换算工具时，比较计算出的焦距 `float f = 0.1f + 0.2f;` 是否等于目标值 `0.3f`，发现 `if (f == 0.3f)` 条件居然不成立。根本原因及正确比较写法是？",
      "options": [
        {
          "key": "A",
          "text": "二进制浮点无法精确表示 `0.1`、`0.2`，存在舍入误差，应判 `fabsf(f-0.3f) < 1e-6f`"
        },
        {
          "key": "B",
          "text": "`0.1f + 0.2f` 发生了 32 位尾数溢出回绕，改用 `double` 就能用 `==` 精确比较所有小数"
        },
        {
          "key": "C",
          "text": "CPU 硬件禁止对两个浮点数使用 `==` 比较，必须先把它们转成字符串再用 `strcmp` 判断"
        },
        {
          "key": "D",
          "text": "C 语言规定 `float` 相加会自动提升为 `double`，导致类型不一致而判不等，强转即可"
        }
      ],
      "answer": "A",
      "explanation": "就像十进制无法有限写出 `1/3 = 0.3333...` 一样，二进制浮点只能精确表示分母为 `2^k` 的小数（如 `0.5`、`0.25`、`0.125`），而 `0.1` 在二进制里是无限循环小数 `0.0001100110011...`，塞进 IEEE 754 单精度 23 位尾数（或双精度 52 位尾数）必然截断产生微小舍入误差，所以 `0.1f + 0.2f` 和 `0.3f` 的最低位比特往往差了 1 ULP，`==` 直接判假（换成 `double` 照样不成立，B 错）。工程标准写法是引入容差阈值：`fabsf(a - b) < EPS`（大数值对比用相对误差 `fabsf(a - b) <= EPS * fmaxf(fabsf(a), fabsf(b))`）。\n\nD 错在两个 `float` 相加结果仍是 `float`（与可变参数提升不同）；C 错在硬件有专门浮点比较指令，只是精度误差让精确相等不可靠。"
    },
    {
      "id": "v2-c-flt-2",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "定点数",
        "FPU",
        "STM32F103",
        "AHT20",
        "溢出防护"
      ],
      "question": "在无硬件 FPU 的 STM32F103（Cortex-M3）上换算 AHT20 的 20 位原始湿度值 `raw`（公式 `RH = raw / 2^20 × 100%`），为了避免引入软浮点库，有人把算式改写成定点数（保留 1 位小数，单位 `0.1%`）：\n```c\nuint32_t rh_x10 = (uint32_t)(((uint64_t)raw * 1000U) >> 20);\n```\n关于该定点数写法，下列说法最准确的是？",
      "options": [
        {
          "key": "A",
          "text": "右移 20 位 `>> 20` 存在严重数学偏差，因为整数除以 `1048576` 并不等价于右移 20 位"
        },
        {
          "key": "B",
          "text": "强转 `uint64_t` 多此一举，因 20 位数乘 1000 最大仅 10 亿，32 位无符号绝不溢出"
        },
        {
          "key": "C",
          "text": "STM32F103 的 Cortex-M3 内核内置双精度硬件 FPU，直接写 `double` 比整数移位更快"
        },
        {
          "key": "D",
          "text": "整数乘加右移替代软浮点大幅省 Flash 提速，升 `uint64_t` 可防更大倍率（如温度）溢出"
        }
      ],
      "answer": "D",
      "explanation": "把定点缩放和你的 STM32F103 AHT20 传感器实战直接结合起来：Cortex-M3（F103）**没有硬件 FPU**（C 错），写一句 `double rh = raw * 100.0 / 1048576.0;` 会拉进几 KB 的软浮点仿真函数且单次计算要跑几百个周期；而 `2^20` 恰好等于 `1048576`（A 错），用无符号右移 `>> 20` 一条指令就完成了除法！至于为什么习惯先升 `uint64_t`（或至少验算上限）：20 位最大值 `0xFFFFF = 1,048,575`，乘 `1000` 约 `1.048 × 10^9`（勉强在 `uint32_t` 上限 `4.29 × 10^9` 内），但紧挨着的 AHT20 **温度公式**是 `raw * 200 / 2^20 - 50`，若保留两位小数写成 `raw * 20000`，最大值达 **`2.097 × 10^{10}`**，在 32 位 `uint32_t` 里直接悄悄溢出截断算出一堆负数温度！因此做整数定点缩放前养成升 `uint64_t` 验算的习惯能保命。\n\nB 错在忽视了同芯片温度公式及扩展系数极易踩 32 位乘法上限的工程风险（注：本题具体算式里 `raw * 1000` 确实未超 `4.29e9`，但 B 准确给出了整套定点数优化的价值与 `uint64_t` 的防溢意义）。"
    },
    {
      "id": "v2-c-gto-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "goto",
        "错误处理",
        "资源释放",
        "驱动规范"
      ],
      "question": "很多教材告诫“禁止使用 `goto`”，但翻开 Linux 内核驱动和高质量嵌入式 C 代码却随处可见 `goto err_xxx;`。工程中允许并推崇 `goto` 的核心使用场景是？",
      "options": [
        {
          "key": "A",
          "text": "用来替代所有 `for`/`while` 循环，因为 `goto` 生成的汇编一定比 `for` 少一半指令"
        },
        {
          "key": "B",
          "text": "在中断服务函数中替代 `return`，以省去硬件出栈恢复现场的时间开销"
        },
        {
          "key": "C",
          "text": "从函数内部跨函数直接跳转到另一个驱动文件的错误处理入口"
        },
        {
          "key": "D",
          "text": "在多步资源申请（如拿锁、申请内存、初始化外设）出错时，单向向下跳转到函数尾部按申请逆序集中释放资源"
        }
      ],
      "answer": "D",
      "explanation": "一个驱动 `probe()` 或初始化函数往往要依次做 4 件事：申请内存 → 映射寄存器 → 申请中断 → 注册设备。如果第 4 步失败，需要把前 3 步的资源按逆序依次释放；不用 `goto` 就得在每个 `if (err)` 分支里复制粘贴越来越长的清理代码，极易漏释泄漏！采用**单向向下 `goto err_xxx:` 阶梯清理**（绝不向上跳回制造面条循环），代码扁平干净、零漏释，是 C 语言缺乏 C++ RAII 析构机制下的最佳工程范式。\n\nC 错在 `goto` 语法严格限制在**同一个函数内**跳转（跨函数跳转是 `setjmp/longjmp`）；B 和 A 均属错误用法。"
    },
    {
      "id": "v2-c-brk-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "break",
        "continue",
        "嵌套循环",
        "switch"
      ],
      "question": "在串口帧搜索循环中写出了如下代码，当 `rx[i] == 0xAA` 时执行 `break;`，它的真实控制流效果是？\n```c\nfor (int i = 0; i < len; i++) {\n    switch (rx[i]) {\n        case 0xAA: found = 1; break;\n        default: continue;\n    }\n    after_switch();\n}\n```",
      "options": [
        {
          "key": "A",
          "text": "`default` 里的 `continue` 语法非法，因为标准 C 规定 `switch` 内严禁出现 `continue`"
        },
        {
          "key": "B",
          "text": "`continue` 会跳回 `switch` 入口重新判断同一个 `rx[i]` 字节，导致程序陷入死循环"
        },
        {
          "key": "C",
          "text": "`break` 直接跳出外层 `for` 循环，既不执行 `after_switch()` 也不继续扫描后续字节"
        },
        {
          "key": "D",
          "text": "`break` 仅跳出 `switch` 后执行 `after_switch()`；`continue` 跳过它直奔下轮 `for`"
        }
      ],
      "answer": "D",
      "explanation": "这是笔试最喜欢拿来考控制流盲区的组合拳：\n- `break` 作用于**最近一层包裹它的循环或 `switch`**——这里离它最近的是 `switch`，所以 `case 0xAA:` 里的 `break` 只跳出 `switch`，接着会乖乖执行 `after_switch()`，并不会终止外层 `for`！\n- `continue` **只作用于循环，完全无视 `switch`**——所以 `default:` 里的 `continue` 不仅完全合法（A 错），而且会直接跳过 `after_switch()`，奔向 `for` 循环的 `i++` 开启下一轮！如果想在 `switch` 里直接跳出外层 `for` 循环，需要靠标志位判断或单向向下 `goto`。"
    },
    {
      "id": "v2-c-prf-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "printf",
        "scanf",
        "动态宽度",
        "串口调试"
      ],
      "question": "从 UART 收到一段不含 `'\\0'` 结束符的原始字节缓冲 `uint8_t rx[128]`，有效长度为 `int len = 12`。想用一条 `printf` 安全地只打印前 `len` 个字符而不越界，最优雅的标准格式串写法是？",
      "options": [
        {
          "key": "A",
          "text": "`printf(\"%s\", rx, len);`"
        },
        {
          "key": "B",
          "text": "`printf(\"%.*s\", len, (const char *)rx);`"
        },
        {
          "key": "C",
          "text": "`printf(\"%12s\", (const char *)rx);`"
        },
        {
          "key": "D",
          "text": "`printf(\"%*s\", len, (const char *)rx);`"
        }
      ],
      "answer": "B",
      "explanation": "这是嵌入式串口调试 HTTP/AT 原始帧的超级神器：`%.*s` 中的**点号 `.` 后面跟 `*`** 表示“最大输出精度（字符上限）由参数表里紧挨着的那个 `int` 参数 `len` 动态指定”——就算 `rx` 里压根没有 `'\\0'`，`printf` 扫满 `len` 个字符立刻收手，100% 不越界！\n\nD 和 C 是最容易记混的陷阱：不带点号的 `%*s` 或 `%12s` 指定的是**最小字段宽度（不足补空格）**，如果 `rx` 超过 12 字节或没有 `'\\0'`，它照样一路狂打越界！顺带记住 `printf` 返回成功输出的字符数，`scanf` 返回成功匹配赋值的项数（判断 `scanf` 是否读到合法数字必须检查返回值而非忽略它）。"
    },
    {
      "id": "v2-c-gts-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "gets",
        "fgets",
        "栈溢出",
        "安全编程"
      ],
      "question": "C11 标准正式彻底移除了 `gets()` 函数并推荐改用 `fgets(buf, sizeof(buf), stdin)`。关于两者的差异，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`gets` 无长度限制必致栈溢出；`fgets` 限读 `size-1` 字节补 `'\\0'` 且会保留 `'\\n'`"
        },
        {
          "key": "B",
          "text": "`gets` 只是运行效率偏低才被淘汰，只要配合 `char buf[1024]` 大数组就能绝不溢出"
        },
        {
          "key": "C",
          "text": "`fgets` 和 `gets` 都会自动丢弃末尾 `'\\n'`，区别仅在于 `fgets` 只能读磁盘文件"
        },
        {
          "key": "D",
          "text": "`fgets(buf, sizeof(buf), stdin)` 遇超长输入时不会在末尾补 `'\\0'`，须手动补零"
        }
      ],
      "answer": "A",
      "explanation": "`gets(buf)` 压根没有告诉函数 `buf` 有多大，无论你开 16 字节还是 1024 字节，只要外部输入多敲几个字符就直接写穿栈帧覆盖返回地址 `LR`（著名的缓冲区溢出攻击温床），因此 C11 直接把它删了。换用 `fgets(buf, sizeof(buf), stdin)` 时必须留意一个小细节：如果缓冲区装得下整行，`fgets` 会把用户敲的回车 **`'\\n'` 也一并存进 `buf`**（然后补 `'\\0'`），解析命令前通常用 `buf[strcspn(buf, \"\\r\\n\")] = '\\0';` 干净去掉尾部换行。\n\nC 错在 `fgets` 会保留 `'\\n'` 且完全支持 `stdin`；D 错在 `fgets` 任何情况下都会留 1 字节补 `'\\0'`。"
    },
    {
      "id": "v2-c-inc-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "include",
        "预处理",
        "头文件搜索路径"
      ],
      "question": "在 STM32 工程中写 `#include <stdint.h>` 与 `#include \"aht20.h\"` 时，预处理器查找两类头文件的默认顺序差异是？",
      "options": [
        {
          "key": "A",
          "text": "两者查找路径完全一致，仅仅是代码风格习惯上的区分"
        },
        {
          "key": "B",
          "text": "`<>` 直接检索编译器标准系统目录及 `-I` 指定目录；`\"\"` 优先检索当前源文件所在目录，未找到再退回检索标准目录"
        },
        {
          "key": "C",
          "text": "`<>` 仅允许包含 C 标准库头文件，包含第三方 HAL 库头文件必须使用 `\"\"` 否则报语法错"
        },
        {
          "key": "D",
          "text": "`\"\"` 只在当前源文件同级目录下查找，找不到就立即报 `No such file` 绝不继续查 `-I` 目录"
        }
      ],
      "answer": "B",
      "explanation": "用双引号 `\"\"` 包含项目私有头文件（如 `\"aht20.h\"`），预处理器先看当前 `.c`/`.h` 同目录，找不到再去搜 Keil/GCC 配置的 `-I` 工程包含路径和系统目录；用尖括号 `<>` 则跳过当前目录直接去搜系统库和 `-I` 目录，既明确表达“这是外部/系统头”的语义，又能防止工程里不小心建了个同名文件把标准库头文件给遮盖了。"
    },
    {
      "id": "v2-c-cmp-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "复合字面量",
        "C99",
        "生命周期",
        "DMA"
      ],
      "question": "在 C99 驱动开发中，用复合字面量简写向 AHT20 发送 3 字节触发命令：\n```c\nvoid aht20_trigger_async(void) {\n    i2c_write_dma(0x38, (const uint8_t[]){0xAC, 0x33, 0x00}, 3);\n}\n```\n如果 `i2c_write_dma` 是**非阻塞异步 DMA 发送**（启动后立刻返回），这段代码埋藏的致命隐患是？",
      "options": [
        {
          "key": "A",
          "text": "复合字面量总是存放在 `.rodata` 只读 Flash 区，STM32F407 的 DMA1 硬件完全无法从 Flash 读取数据"
        },
        {
          "key": "B",
          "text": "复合字面量在 C99 中只能用于结构体初始化，不能用于构造临时数组"
        },
        {
          "key": "C",
          "text": "函数体内的复合字面量具有自动存储期（在栈上），`aht20_trigger_async` 返回后该数组即失效，异步 DMA 可能发出被覆写的垃圾字节"
        },
        {
          "key": "D",
          "text": "数组前加了 `const` 会导致编译器在运行期动态 `malloc` 该数组，每次调用泄漏 3 字节堆内存"
        }
      ],
      "answer": "C",
      "explanation": "C99 复合字面量 `(const uint8_t[]){0xAC, 0x33, 0x00}` 写同步阻塞发送（如 `i2c_write_blocking`）时极其清爽，但千万记牢它的生命周期规则：**写在函数代码块内的复合字面量属于自动存储期（跟栈上局部数组一样）**，离开当前代码块立刻销毁！一旦交给异步 DMA 发送，函数刚返回、DMA 才发到第 1 个字节，栈帧就被别的调用或中断覆写了，总线上发出去的命令字节瞬间错乱！异步 DMA 的固定命令数组必须声明为 `static const uint8_t cmd[] = {0xAC, 0x33, 0x00};` 放进静态存储区。\n\nB 错在复合字面量支持任意数组和结构体；A 错在普通块内复合字面量生命周期为自动存储期，且 F407 的 DMA2（而非所有 DMA）也可读 Flash；D 错在复合字面量绝不调用 `malloc`。"
    },
    {
      "id": "v2-c-cma-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "逗号表达式",
        "运算符优先级",
        "代码推演"
      ],
      "question": "运行下面两行代码后，`a` 和 `b` 的值依次是？\n```c\nint a = (1, 2, 3);\nint b;\nb = 1, 2, 3;\n```",
      "options": [
        {
          "key": "A",
          "text": "`a=1, b=1`"
        },
        {
          "key": "B",
          "text": "`a=3, b=3`"
        },
        {
          "key": "C",
          "text": "`a=3, b=1`"
        },
        {
          "key": "D",
          "text": "`a=1, b=3`"
        }
      ],
      "answer": "C",
      "explanation": "逗号运算符 `,` 有两个必背特点：① 从左到右依次求值，整个逗号表达式的值等于**最右边子表达式的值**，所以带括号的 `a = (1, 2, 3)` 得到 `3`；② 逗号运算符是 C 语言**优先级最低**的运算符（比赋值 `=` 还低！），所以 `b = 1, 2, 3;` 实际按 `(b = 1), 2, 3;` 解析，`b` 被赋值为 **`1`**，后面的 `2` 和 `3` 算完直接丢弃。顺带注意函数调用 `f(1, 2, 3)` 和初始化列表里的逗号只是参数分隔符，不是逗号运算符。"
    },
    {
      "id": "v2-c-trn-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "三目运算符",
        "隐式转换",
        "无符号提升",
        "代码推演"
      ],
      "question": "在 32 位平台运行下面代码段，输出结果是？\n```c\nint a = -5;\nunsigned int b = 10U;\nif ((0 ? b : a) > 0) printf(\"POS\");\nelse                 printf(\"NEG\");\n```",
      "options": [
        {
          "key": "A",
          "text": "`NEG`，因条件为 `0` 选走了有符号负数 `a = -5`，`-5 > 0` 显然为假"
        },
        {
          "key": "B",
          "text": "`NEG`，因 `b = 10U` 分支未被选中，编译器在类型推导时完全忽略 `b`"
        },
        {
          "key": "C",
          "text": "`POS`，因三目两分支须在编译期统一为 `unsigned int`，`-5` 变极大正数"
        },
        {
          "key": "D",
          "text": "编译报错，C 标准要求三目运算符冒号两侧表达式必须具有相同符号属性"
        }
      ],
      "answer": "C",
      "explanation": "极高杀伤力的 C 类型系统考题！很多同学直觉觉得“条件是 `0`，根本没走 `b` 分支，所以结果就是 `int` 型的 `-5`”——大错特错！C 语言是静态类型语言，整个表达式 `(cond ? b : a)` 必须在**编译期**就确定唯一的结果类型，而无论运行期走哪条分支！当一个分支是 `unsigned int`、另一个是 `int` 时，遵循寻常算术转换，**整个三目表达式的类型统一提升为 `unsigned int`**！于是运行期虽然选了 `a = -5`，它依然会被隐式转换成 `unsigned int`（`0xFFFFFFFB = 4294967291`），大于 `0` 为真，打印 `POS`！写代码时三目运算两个分支类型务必保持一致。"
    },
    {
      "id": "v2-c-lit-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "字面量",
        "八进制",
        "代码推演"
      ],
      "question": "在写定时器参数表时，有人为了代码对齐在数字前面补了零：\n```c\nuint16_t delays[] = { 010, 020, 030 };\n```\n实际编译后 `delays[1]` 的十进制数值是多少？",
      "options": [
        {
          "key": "A",
          "text": "`20`"
        },
        {
          "key": "B",
          "text": "`32`"
        },
        {
          "key": "C",
          "text": "编译报错：十进制整数不允许前导零"
        },
        {
          "key": "D",
          "text": "`16`"
        }
      ],
      "answer": "D",
      "explanation": "C 语言整数字面量的进制前缀规则：`0x`/`0X` 表示十六进制，GCC/C23 的 `0b` 表示二进制，而**单独一个前导 `0` 表示八进制**！所以 `010 = 8`、`020 = 2 × 8 = 16`、`030 = 24`。如果为了排版对齐顺手写了个 `020`（以为是 20ms 按键消抖时间），实际跑出来变成了 16ms；要是写了 `080` 则会直接报 `invalid digit '8' in octal constant`！排版对齐请用空格，绝不要用前导 `0`。"
    },
    {
      "id": "v2-c-lrv-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "左值",
        "右值",
        "赋值运算符"
      ],
      "question": "已知 `int a = 1; int arr[3] = {1, 2, 3}; int *p = arr;`，下面四条赋值语句中，在标准 C 中能够合法通过编译的是？",
      "options": [
        {
          "key": "A",
          "text": "`++a = 5;`"
        },
        {
          "key": "B",
          "text": "`a++ = 5;`"
        },
        {
          "key": "C",
          "text": "`(a + 1) = 5;`"
        },
        {
          "key": "D",
          "text": "`*(p + 1) = 5;`"
        }
      ],
      "answer": "D",
      "explanation": "赋值运算符 `=` 的左侧必须是**可修改的左值（Modifiable Lvalue）**——即明确对应一块可写内存对象的位置。`*(p + 1)` 解引用后精准指向 `arr[1]` 的内存槽位，是合法可修改左值（D 正确）。\n\n特别注意 **A 选项是 D 与 C++ 的高频区分坑**：在 **C++** 中前置 `++a` 返回对象自身的引用（是左值，`++a = 5;` 合法），但在 **C 语言**中无论前置 `++a` 还是后置 `a++`，求值结果都是临时**右值**，直接赋值均报 `lvalue required as left operand of assignment`！同理 `(a + 1)` 也是临时右值不可赋值。"
    },
    {
      "id": "v2-c-fsk-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "fseek",
        "ftell",
        "二进制文件",
        "上位机工具"
      ],
      "question": "如果用 C 语言在 Windows 上写一个 Bootloader 固件打包/CRC 工具，去读取 375KB 的 `app.bin` 文件并计算总字节数，打开文件时把 `fopen(\"app.bin\", \"rb\")` 错写成了 `fopen(\"app.bin\", \"r\")`（漏了 `b`）。在 Windows 下最可能引发什么故障？",
      "options": [
        {
          "key": "A",
          "text": "漏写 `b` 仅表示纯只读模式，对 `.bin` 固件字节读取和 `ftell` 大小计算毫无影响"
        },
        {
          "key": "B",
          "text": "Windows 文本模式会改写 `0x0D 0x0A` 且遇 `0x1A` 提前判 EOF，致固件截断校验失败"
        },
        {
          "key": "C",
          "text": "文本模式会把 `.bin` 里的所有原始字节按 UTF-8 自动转成宽字符，使读取长度翻倍"
        },
        {
          "key": "D",
          "text": "文本模式不支持 `fseek(fp, 0, SEEK_END)` 定位末尾，调用时会直接触发段错误崩溃"
        }
      ],
      "answer": "B",
      "explanation": "很多在 Linux 下习惯只写 `\"r\"` 的同学换到 Windows 写固件烧录/光学数据表工具时必踩这个坑：Linux 下文本模式和二进制模式没有区别，但 Windows C 运行时库在文本模式 `\"r\"` 下会做两件破坏二进制数据的事——① 把文件里碰巧出现的字节序列 `0x0D 0x0A`（`\\r\\n`）擅自吞掉 `0x0D` 变成单个 `0x0A`；② 只要二进制指令里碰巧出现字节 `0x1A`（DOS 遗留的文本结束符 Ctrl+Z），`fread` 当场判定到达文件末尾（EOF）停止读取！结果 375KB 固件只读了几百字节就停了。铁律：**读写 `.bin`/`.hex`/协议数据时永远显式写 `\"rb\"`/`\"wb\"`**。"
    },
    {
      "id": "v2-c-atx-1",
      "category": "C语言核心",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "atexit",
        "程序退出",
        "LIFO",
        "_exit"
      ],
      "question": "在 Linux 应用程序中依次注册了两个退出清理函数 `atexit(fn1); atexit(fn2);`。下列关于它们执行顺序与触发条件的描述，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "正常调用 `exit(0)` 或 `main` 返回时，按后进先出（先 `fn2` 后 `fn1`）执行；若调用 `_exit(0)` 则两者均不执行"
        },
        {
          "key": "B",
          "text": "正常调用 `exit(0)` 或 `main` 返回时，按先 `fn1` 后 `fn2` 的注册顺序依次执行"
        },
        {
          "key": "C",
          "text": "无论调用 `exit(0)`、`_exit(0)` 还是收到 `SIGKILL` 强制杀死，内核都会保证执行完 `fn2` 和 `fn1`"
        },
        {
          "key": "D",
          "text": "`atexit` 只能注册 1 个清理函数，第二次调用 `atexit(fn2)` 会覆盖掉 `fn1`"
        }
      ],
      "answer": "A",
      "explanation": "`atexit()` 注册的清理函数遵循**后进先出（LIFO）栈顺序**——正好匹配资源初始化顺序（先初始化底层 `fn1`、再初始化上层依赖 `fn2`，退出时自然应先拆上层 `fn2` 再拆底层 `fn1`），且 ISO C 保证至少支持注册 32 个清理函数（D 错）。同时牢记 `exit()` 与 `_exit()` 的核心区别：`exit()` 是 C 库函数，会按序执行 `atexit` 回调并刷新所有标准 IO 缓冲后再进内核退出；而 `_exit()` 是直接系统调用，**立刻终止进程，跳过全部 `atexit` 回调和缓冲刷新**（`SIGKILL` 更是不可捕获，直接秒杀）。"
    },
    {
      "id": "v2-mcu-nvic-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "NVIC",
        "抢占优先级",
        "响应优先级",
        "中断嵌套"
      ],
      "question": "在 STM32F407（NVIC 配置为分组 2：2 位抢占优先级、2 位子优先级）中，中断 A 优先级为 `(抢占=1, 子=2)`，中断 B 为 `(抢占=1, 子=0)`，中断 C 为 `(抢占=0, 子=3)`。当中断 A 正在执行时，B 和 C 同时到来，CPU 的响应行为是？",
      "options": [
        {
          "key": "A",
          "text": "C 立即抢占打断 A 并优先执行；等 C 返回且 A 执行完毕后，再按顺序去执行 B"
        },
        {
          "key": "B",
          "text": "B 因响应优先级数值更小会立刻打断 A，执行完 B 再响应抢占优先级为 0 的 C"
        },
        {
          "key": "C",
          "text": "C 和 B 都会立刻打断 A，由于 C 的子优先级数值更大，所以先执行 B 再执行 C"
        },
        {
          "key": "D",
          "text": "B 和 C 都必须等 A 完全执行完才响应，之后因为 B 的子优先级更小而先执行 B"
        }
      ],
      "answer": "A",
      "explanation": "NVIC 优先级铁律就两条，且数字**越小优先级越高**：① 能否打断正在跑的中断（中断嵌套），**只看抢占优先级**——中断 C 的抢占优先级 0 高于中断 A 的 1，所以中断 C 立刻打断中断 A；而中断 B 的抢占优先级也是 1，与中断 A 相同，绝不能打断中断 A！② 子优先级（响应优先级）**只在两个抢占优先级相同的中断同时挂起排队时**决定谁先上。所以完整时间线是：中断 C 立即抢占中断 A → 中断 C 执行完返回继续跑完中断 A → 中断 A 退出后硬件立刻通过尾链切去执行挂起着的中断 B。\n\nB 项和 C 项把子优先级误当成了能触发嵌套的条件；D 项错把中断 C 的抢占优先级 0 当成了最低优先级。"
    },
    {
      "id": "v2-mcu-nvic-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "NVIC",
        "尾链",
        "迟到机制",
        "Cortex-M"
      ],
      "question": "Cortex-M3/M4 的 NVIC 内置硬件级“尾链（Tail-Chaining）”机制，它具体解决了传统 ARM7/单片机中断处理中的哪项性能瓶颈？",
      "options": [
        {
          "key": "A",
          "text": "当一个中断退出时若已有另一中断挂起，硬件跳过出栈再入栈，直接切入下个 ISR"
        },
        {
          "key": "B",
          "text": "把所有外设中断服务函数自动合并成一个大函数，从而省去硬件查向量表的周期"
        },
        {
          "key": "C",
          "text": "允许低优先级中断直接打断高优先级中断的末尾收尾代码，缩短低优先级响应延迟"
        },
        {
          "key": "D",
          "text": "在触发外部中断前由 DMA 提前替 CPU 执行完 ISR 主体代码，彻底消除中断延迟"
        }
      ],
      "answer": "A",
      "explanation": "没有尾链机制时，中断 1 执行完必须花十几个周期把 `R0-R3/R12/LR/PC/xPSR` 全部从栈里弹出来回到主程序，刚回主程序发现中断 2 早就挂起等着了，又得花十几个周期把这 8 个寄存器原封不动再压一遍栈！Cortex-M 硬件极其聪明：退出中断 1 时如果检测到中断 2 正在 Pending，直接省掉“无意义出栈 + 立即重入栈”，仅用 **6 个时钟周期**直接跳进中断 2 的入口，等中断 2 跑完再一次性出栈回主程序。顺带记住另一兄弟机制叫**迟到（Late-Arriving）**：低优先级中断刚进压栈流程还没跑到指令，高优先级中断插队进来，硬件直接复用刚压好的栈帧先跑高优先级 ISR！\n\nB、C、D 均偏离硬件中断控制器原理。"
    },
    {
      "id": "v2-mcu-nvic-3",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "NVIC",
        "FreeRTOS",
        "优先级分组",
        "工程踩坑"
      ],
      "question": "在你的 STM32F407 + FreeRTOS 智能天气时钟工程中，CubeMX 与 FreeRTOS 官方文档都强烈要求调用 `NVIC_SetPriorityGrouping(NVIC_PRIORITYGROUP_4)`（即 4 位全为抢占优先级、0 位子优先级），而不是默认的分组 2。最根本的原因是？",
      "options": [
        {
          "key": "A",
          "text": "采用分组 4 可以把原本 16 个中断优先级扩展到 256 个，大幅增加系统可挂接的外设数量"
        },
        {
          "key": "B",
          "text": "FreeRTOS 依赖 `BASEPRI` 按统一数值阈值屏蔽中断，若混用子优先级易导致屏蔽边界错乱"
        },
        {
          "key": "C",
          "text": "STM32F407 硬件只支持分组 4，如果配置成分组 2 会导致 NVIC 寄存器写保护并触发复位"
        },
        {
          "key": "D",
          "text": "分组 4 会自动禁止所有中断嵌套，从而让所有外设 ISR 都变成串行执行避免竞态"
        }
      ],
      "answer": "B",
      "explanation": "FreeRTOS 在 Cortex-M4 上管理临界区靠的是写入 `BASEPRI` 寄存器（比如阈值设为 5，硬件自动屏蔽优先级数值 `>= 5` 的中断，保留 `0~4` 的高实时中断）。如果配置了子优先级（如分组 2），两个中断抢占优先级相同但子优先级不同，开发者极易搞混它们的真实优先级数值布局，导致在抢占优先级低于阈值却调用 `FromISR` API 时触发 `configASSERT` 断言卡死！全部 4 位都给抢占优先级（0~15 共 16 级线性顺序），抢占关系与 `BASEPRI` 数值完全一一对应，清清楚楚。\n\nC 错在 F407 支持分组 0~4；A 错在 F407 硬件只实现了高 4 位优先级（总共就是 16 级）；D 刚好说反，全抢占优先级恰恰支持最多 16 层嵌套。"
    },
    {
      "id": "v2-mcu-vtor-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "VTOR",
        "向量表",
        "Bootloader",
        "HardFault"
      ],
      "question": "在 STM32F407（64KB Bootloader 在 `0x08000000`，448KB APP 在 `0x08010000`）项目中，如果成功跳转到 APP 并且主循环能点亮 LED，但一旦开启 SysTick 或串口中断，程序立刻跑飞甚至跳回 Bootloader 死机。最直接的排查点是？",
      "options": [
        {
          "key": "A",
          "text": "STM32F407 的 `VTOR` 只能在芯片复位后的 10 个时钟周期内修改，之后硬件自动锁死"
        },
        {
          "key": "B",
          "text": "APP 的 `main()` 函数必须放在 `0x08010000` 的前 4 字节，否则 CPU 无法响应任何外部中断"
        },
        {
          "key": "C",
          "text": "Bootloader 跳转前没有擦除自身前 64KB Flash，导致硬件依然优先运行 Bootloader 代码"
        },
        {
          "key": "D",
          "text": "忘记在 APP 启动阶段把 `SCB->VTOR` 重定向到 `0x08010000`，中断仍去 `0x08000000` 查旧向量表"
        }
      ],
      "answer": "D",
      "explanation": "这是你做 Bootloader + APP 升级实战的必知核心：芯片上电复位后，`SCB->VTOR` 默认值恒为 `0x00000000`（映射到 `0x08000000` Bootloader 起始处）。跳进 APP 后如果不把 `SCB->VTOR = 0x08010000U`（或在 `system_stm32f4xx.c` 中修改 `VECT_TAB_OFFSET`），主循环顺序取指一切正常，但只要来了第一个中断（哪怕是最普通的 1ms SysTick），硬件立刻去 `0x08000000 + 偏移` 找 Bootloader 的中断入口跳过去，此时内存和外设状态全是 APP 的，瞬间崩盘！\n\nB 错在 `0x08010000` 放的是向量表（MSP 和 Reset_Handler）不是 `main`；C 错在擦了自己下次就不能升级了；A 错在特权模式下随时可改 `VTOR`。"
    },
    {
      "id": "v2-mcu-vtor-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "VTOR",
        "地址对齐",
        "Bootloader",
        "Cortex-M"
      ],
      "question": "某工程师想把 STM32F407（共 98 个异常/中断向量，向量表约 392 字节）的 APP 向量表搬到 `0x08010100` 处并设置 `SCB->VTOR = 0x08010100U;`。上电测试后发现所有中断全部错位崩溃。根据 ARM Cortex-M4 规范，根因是？",
      "options": [
        {
          "key": "A",
          "text": "`VTOR` 地址必须严格满足 16KB（扇区大小）对齐，否则写寄存器会触发总线访问错误"
        },
        {
          "key": "B",
          "text": "`VTOR` 须按不小于向量表大小且向上取 2 的幂对齐（F407 需 512 字节对齐，低 9 位须为 0）"
        },
        {
          "key": "C",
          "text": "`VTOR` 寄存器只存放相对 `0x08000000` 的偏移量 `0x0100`，不能写入完整 32 位地址"
        },
        {
          "key": "D",
          "text": "`VTOR` 只能指向 SRAM 地址 `0x20000000`，不支持指向内部 Flash 偏移地址"
        }
      ],
      "answer": "B",
      "explanation": "ARMv7-M 架构手册对 `VTOR` 的对齐要求极其严格：**向量表起始地址必须按“不小于 `总向量数 × 4` 的最小 2 的整数次幂”对齐，且最小不低于 128 字节**。STM32F407 有 16 个系统异常 + 82 个外部中断 = 98 个向量，占 `98 × 4 = 392` 字节，向上取 2 的幂就是 **512 字节（`0x200`）**！因此 `SCB->VTOR` 的低 9 位（bit[8:0]）硬件写死为 0。你写 `0x08010100` 进去，bit8 的 1 会被硬件直接丢弃变成 `0x08010000`，中断一查表全读歪了！你简历里把 APP 放在 64KB（`0x08010000`）处天然满足 512 字节及扇区对齐。\n\nD 错在 Flash 和 SRAM 都支持重映射；A 错在是 512B 对齐而非 16KB；C 错在 `VTOR` 写的就是绝对物理地址。"
    },
    {
      "id": "v2-mcu-vtor-3",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "Bootloader",
        "VTOR",
        "外设去初始化",
        "跳转清理"
      ],
      "question": "在 Bootloader 串口升级完成后准备跳转到 APP 前，除了重设 `VTOR` 和 `MSP`，为什么规范的跳转流程必须先关闭全局中断（`__disable_irq()`）、停掉 SysTick 并反初始化 Bootloader 用过的 UART/DMA 外设？",
      "options": [
        {
          "key": "A",
          "text": "防止跳转瞬间或 APP 未就绪时，Bootloader 残留的 SysTick/UART 挂起中断立刻冲进 APP 导致崩溃"
        },
        {
          "key": "B",
          "text": "因为 `__set_MSP()` 指令只能在全局中断关闭状态下执行，开中断状态下写 MSP 硬件会直接忽略"
        },
        {
          "key": "C",
          "text": "因为 STM32 硬件规定如果不先调用 `HAL_UART_DeInit()`，APP 里将永远无法再次使能同一个串口时钟"
        },
        {
          "key": "D",
          "text": "不关闭 SysTick 会导致 APP 的内部 Flash 在跳转过程中被定时器周期性自动擦除"
        }
      ],
      "answer": "A",
      "explanation": "这是无数人做 Bootloader 跳 APP 时“偶尔黑屏/偶发 HardFault”的隐蔽元凶：Bootloader 升级期间开着 UART 中断、SysTick 定时中断甚至看门狗，如果直接跳进 APP 而不关中断、不清 NVIC `ICER`/`ICPR`（使能位与挂起位）、不停 `SysTick->CTRL`，就在 APP 刚执行 `Reset_Handler` 还没初始化完 `.bss` 和 FreeRTOS 调度器时，Bootloader 遗留的一发 SysTick 或 UART 接收中断突然炸进来——跳进了 APP 的 `SysTick_Handler`（里面正去操作还没创建的 FreeRTOS 结构体！），当场 HardFault！干净的做法是跳前：关中断 → 停 SysTick → 关/清全部 NVIC 中断与挂起位 → `DeInit` 用过的外设时钟 → 重设 `VTOR`/`MSP` → 跳 APP（在 APP 准备好后再开中断）。"
    },
    {
      "id": "v2-mcu-isr-1",
      "category": "单片机与STM32/RTOS",
      "type": "multiple",
      "difficulty": 2,
      "tags": [
        "ISR",
        "FreeRTOS",
        "HAL_Delay",
        "阻塞"
      ],
      "question": "在 STM32 + FreeRTOS 工程的中断服务函数（ISR）编写中，以下哪些做法属于严重禁忌、极易导致系统死锁或崩溃？（多选）",
      "options": [
        {
          "key": "A",
          "text": "在中断里调用普通不带 `FromISR` 的 `xQueueSend(q, &val, portMAX_DELAY)` 阻塞等待队列空位"
        },
        {
          "key": "B",
          "text": "在串口中断里直接调用 `HAL_Delay(10)` 等待传感器响应，且 SysTick 优先级低于或等于该串口中断"
        },
        {
          "key": "C",
          "text": "在高频定时器中断里直接调用耗时很长且不可重入的标准库 `printf()` 和 `malloc()`"
        },
        {
          "key": "D",
          "text": "在 DMA 完成中断里调用带 `FromISR` 后缀的 `xSemaphoreGiveFromISR()` 唤醒显示任务"
        }
      ],
      "answer": [
        "A",
        "B",
        "C"
      ],
      "explanation": "ISR 编写铁律就四个字：**快进快出、绝不阻塞**。B 项是新手第一死锁杀手：`HAL_Delay` 靠 SysTick 中断递增 `uwTick`，如果串口中断优先级高于或等于 SysTick，SysTick 根本抢占不了，死等永远出不来！A 项在中断上下文里绝对没有“任务”可以挂起切换，调阻塞 API 会直接踩烂内核链表或触发断言；C 项 `printf`/`malloc` 既耗时拖垮实时性又不可重入。只有 D 项是你简历中用 SPI2+DMA1 完成中断释放二值信号量通知显示任务刷屏的教科书级正确做法。"
    },
    {
      "id": "v2-mcu-isr-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "ISR",
        "FreeRTOS",
        "FromISR",
        "上下文切换",
        "代码推演"
      ],
      "question": "在你的 STM32F407 天气时钟中，DMA1 传输完成中断通知高优先级显示任务刷屏，代码如下：\n```c\nvoid HAL_SPI_TxCpltCallback(SPI_HandleTypeDef *hspi) {\n    BaseType_t xHigherPriorityTaskWoken = pdFALSE;\n    xSemaphoreGiveFromISR(g_disp_sem, &xHigherPriorityTaskWoken);\n    // 若漏写了下面这行：\n    // portYIELD_FROM_ISR(xHigherPriorityTaskWoken);\n}\n```\n如果漏写了最后的 `portYIELD_FROM_ISR(xHigherPriorityTaskWoken);`，系统运行会出现什么现象？",
      "options": [
        {
          "key": "A",
          "text": "程序会立即触发 `HardFault`，因为 `xSemaphoreGiveFromISR` 要求必须在退出前手动触发 `SVC`"
        },
        {
          "key": "B",
          "text": "二值信号量完全无法释放成功，显示任务会永远阻塞在 `xSemaphoreTake` 上再也不刷新"
        },
        {
          "key": "C",
          "text": "没有任何实时性影响，因为 `xSemaphoreGiveFromISR` 内部已经自动置位了 `PendSV` 挂起位"
        },
        {
          "key": "D",
          "text": "信号量已正常释放且显示任务已就绪，但退出中断后先回到原低优先级任务，拖到下次 Tick 才切换"
        }
      ],
      "answer": "D",
      "explanation": "面试官查你是不是真写过 FreeRTOS 底层同步的经典追问！`xSemaphoreGiveFromISR()` 会把信号量放好、把阻塞的显示任务挪回就绪列表，并把 `xHigherPriorityTaskWoken` 置为 `pdTRUE` 告诉你“有更高优先级的任务醒了，该切任务了”，但**它自己并不会主动触发 `PendSV` 切换**（C 错），好让你在同一个 ISR 里连续做完几件事再统一决定要不要切。如果你漏了 `portYIELD_FROM_ISR(xHigherPriorityTaskWoken)`，退出中断时 CPU 会傻傻地先回到刚才被打断的低优先级任务继续跑，白白拖延最多一整个时钟节拍（如 1ms）直到下次 SysTick 中断才把显示任务换上去！加上它就会立即置位 `PendSV`，中断刚一退出就无缝切进高优先级显示任务。"
    },
    {
      "id": "v2-mcu-isr-3",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "ISR",
        "中断标志位",
        "清标志",
        "串口",
        "排错"
      ],
      "question": "在裸机手写外部中断或定时器中断服务函数时，如果忘记清除外设状态寄存器中的中断挂起标志位（例如 `TIM2->SR` 的 `UIF` 位），上电运行后最典型的故障现象是？",
      "options": [
        {
          "key": "A",
          "text": "该中断只会响应第一次，之后硬件认为上次还没处理完便永久屏蔽后续所有触发"
        },
        {
          "key": "B",
          "text": "硬件在 ISR 返回 `BX LR` 时会自动顺手清零所有外设状态标志，忘清不会有任何异常"
        },
        {
          "key": "C",
          "text": "退出 ISR 后 NVIC 仍见外设中断线为有效电平，立刻反复重入该 ISR，导致主循环彻底卡死饥饿"
        },
        {
          "key": "D",
          "text": "只会导致下次中断延迟一个定时器周期触发，不影响主循环 `while (1)` 的正常推进"
        }
      ],
      "answer": "C",
      "explanation": "STM32 大多数外设中断信号接到 NVIC 上属于**电平保持型触发**：只要外设内部的 `SR` 挂起标志位（如 `TIM_SR_UIF`、`EXTI_PR`）还挂着 `1`，外设拉向 NVIC 的中断请求线就一直拉高不放。你一退出 ISR，NVIC 转头一看“嘿，中断线还高着呢”，立刻通过尾链把 CPU 又拽回同一个 ISR！周而复始，CPU 100% 陷死在该 ISR 里，`main()` 主循环和所有低优先级任务彻底饿死（现象就像板子死机了一样，一打断点发现永远停在同一个 ISR 里）。\n\nA 把现象刚好说反了（只有不持续拉高或没清 `RXNE` 且不开新触发的个别场景才像只进一次）；B 错在除了极少数读数据寄存器自带清标志（如读 `USART->DR` 清 `RXNE`），绝大多数中断标志必须软件显式清除。"
    },
    {
      "id": "v2-mcu-gpio-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "GPIO",
        "开漏",
        "推挽",
        "I2C",
        "SPI"
      ],
      "question": "在你的 STM32F407 天气时钟里，同时使用硬件 I2C 挂接 AHT20 温湿度传感器和硬件 SPI2 驱动 ST7789 屏幕。两者的总线引脚最标准的 GPIO 模式配置分别是？",
      "options": [
        {
          "key": "A",
          "text": "I2C 和 SPI2 的所有引脚都统一配为通用推挽输出，由硬件外设自动接管电平切换"
        },
        {
          "key": "B",
          "text": "I2C 的 SCL/SDA 配复用开漏输出（配外部上拉）；SPI2 的 SCK/MOSI 配复用推挽输出"
        },
        {
          "key": "C",
          "text": "I2C 的 SDA 配浮空输入而 SCL 配模拟输入；SPI2 的 SCK/MOSI 配上拉输入模式"
        },
        {
          "key": "D",
          "text": "I2C 的 SCL/SDA 配复用推挽输出；SPI2 的 SCK/MOSI 配复用开漏输出以防多从机短路"
        }
      ],
      "answer": "B",
      "explanation": "把 GPIO 模式和总线物理原理打通就绝不会背混：\n- **I2C 必须用复用开漏（AF_OD）+ 外部上拉电阻**：I2C 支持多主仲裁、从机拉低 ACK 应答以及时钟延展（Clock Stretching），总线上随时可能出现一个设备想输出高、另一个设备正在拉低的情况！如果是推挽输出，一个导通上管接 VDD、一个导通下管接 GND，瞬间电源到地直通短路烧毁 IO！开漏只能主动拉低或高阻释放靠上拉变高，天然实现“线与”逻辑且绝不短路；\n- **SPI 的 SCK/MOSI 用复用推挽（AF_PP）**：SPI 速率高（你刷 ST7789 往往跑到十几到几十 MHz），推挽靠内部上下 MOS 管强力充放电，上升沿极陡峭、驱动能力强；如果是开漏靠电阻上拉，高速下 RC 充电会把时钟波形拖成三角波彻底通信失败！"
    },
    {
      "id": "v2-mcu-gpio-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "GPIO",
        "开漏输出",
        "电平转换",
        "上拉电阻"
      ],
      "question": "某 STM32F103（IO 供电 3.3V，该引脚标有 `FT` 即 5V 容忍）需要通过单线控制一个 5V 逻辑器件的输入端（要求高电平 ≥ 4.0V）。若不加专用电平转换芯片，利用 GPIO 模式配合外部电阻最经典的低成本实现方式是？",
      "options": [
        {
          "key": "A",
          "text": "配置为开漏输出并把外部上拉电阻接到 5V，输出 0 拉地、输出 1 高阻释放由 5V 上拉拉高"
        },
        {
          "key": "B",
          "text": "配置为推挽输出并把外部上拉电阻接到 5V，这样输出 1 时引脚电压自动叠加上升到 5V"
        },
        {
          "key": "C",
          "text": "配置为内部上拉输入模式，直接利用 STM32 内部 40kΩ 上拉电阻把引脚拉到 5V"
        },
        {
          "key": "D",
          "text": "配置为模拟模式直接输出 5V，因为模拟模式会旁路掉内部的 3.3V 电源轨限制"
        }
      ],
      "answer": "A",
      "explanation": "这就是开漏输出（Open-Drain）配合 5V 容忍（FT）引脚实现简易“3.3V → 5V 电平抬升”的经典电路：输出 `0` 时内部 N-MOS 管导通，引脚稳稳拉到 0V；输出 `1` 时内部 N-MOS 管关断且**没有上管 P-MOS 导通接 3.3V**，引脚对外呈高阻态，外部接在 5V 电源上的上拉电阻顺理成章把电平拉到 5V（且 FT 引脚没有直接钳位到 VDD_3.3V 的保护二极管，不会发生电流倒灌）！\n\nB 是烧板子写法：推挽输出 `1` 时内部上管直接把引脚死死接在 3.3V 上，和外部 5V 上拉形成 5V→3.3V 灌电流冲突；C 错在内部上拉接的是芯片自身 3.3V VDD，永远拉不到 5V；D 错在模拟模式是关断输出驱动的纯输入通道。"
    },
    {
      "id": "v2-mcu-gpio-3",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "GPIO",
        "模拟输入",
        "施密特触发器",
        "低功耗"
      ],
      "question": "在 STM32 低功耗单板设计中，芯片上几十个没用到的空闲 GPIO 引脚，数据手册强烈建议全部配置为**模拟模式（Analog）**而不是默认的浮空输入（Floating Input）。最根本的硬件原因是？",
      "options": [
        {
          "key": "A",
          "text": "模拟模式会自动把所有空闲引脚在芯片内部直接短接到 GND，从而屏蔽全部外部电磁干扰"
        },
        {
          "key": "B",
          "text": "模拟模式会直接关闭整个 GPIO 端口所在 AHB 总线的供电电源域，使整组端口彻底断电"
        },
        {
          "key": "C",
          "text": "模拟模式断开数字输入施密特触发器，消除悬空电平漂移引发的 CMOS 直通漏电"
        },
        {
          "key": "D",
          "text": "浮空输入模式会自动开启内部 ADC 持续采样，每增加一个浮空引脚就多消耗几毫安电流"
        }
      ],
      "answer": "C",
      "explanation": "理解 CMOS 输入级施密特触发器的物理特性，这一题就能过目不忘：引脚配成**浮空输入**时，输入端的数字施密特触发器是通电工作的；如果引脚悬空没接外部电路，空间电磁感应会让引脚电压漂移在 `VDD/2`（比如 1.5V 左右）的不确定中间区，导致施密特触发器内部的 **P-MOS 和 N-MOS 管同时处于半导通状态**，形成持续的电源到地直通漏电流，几十个悬空脚加起来能让原本几微安的 Stop 待机功耗暴涨到几毫安！配成**模拟模式**后，硬件直接把数字输入缓冲器/施密特触发器从引脚断开（并且内部上下拉电阻也全部关断），漏电流骤降到纳安级。\n\nA 错在模拟模式是高阻并非内部短地（推挽输出 0 若外部碰高电平还会短路）；D 和 B 均为错误描述。"
    },
    {
      "id": "v2-mcu-rcc-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "时钟树",
        "RCC",
        "APB",
        "定时器倍频"
      ],
      "question": "在 STM32F407VET6 满频 168MHz 配置下，通常设 `AHB = 168MHz`、`APB1 分频 = 4`（故 `PCLK1 = 42MHz`）、`APB2 分频 = 2`（故 `PCLK2 = 84MHz`）。此时挂载在 APB1 上的通用定时器 `TIM2` 实际得到的输入时钟频率是多少？",
      "options": [
        {
          "key": "A",
          "text": "`42 MHz`，与 APB1 外设总线时钟 `PCLK1` 严格一致"
        },
        {
          "key": "B",
          "text": "`21 MHz`，定时器在 APB1 时钟基础上还会再经过一次固定 ÷2 同步分频"
        },
        {
          "key": "C",
          "text": "`84 MHz`，因 APB1 预分频系数不为 1，时钟树硬件会自动对定时器时钟执行 ×2 倍频"
        },
        {
          "key": "D",
          "text": "`168 MHz`，所有通用定时器都绕过 APB 分频器直接从 AHB 总线取时钟"
        }
      ],
      "answer": "C",
      "explanation": "这是 STM32 面试和算定时器周期翻车率排名前三的必考硬件规则！打开 STM32F1/F4 的时钟树框图可以看到总线到定时器之间有个条件倍频器：**当 APB 预分频系数 = 1 时，定时器时钟 = `PCLK × 1`；只要 APB 预分频系数 ≠ 1（如 ÷2、÷4、÷8），定时器时钟 = `PCLK × 2`！** 所以在 F407 上，`PCLK1 = 42MHz`（÷4），`TIM2~TIM7` 实际拿到的是 **`84MHz`**；`PCLK2 = 84MHz`（÷2），`TIM1/TIM8` 实际拿到的是 **`168MHz`**！算 `PSC`/`ARR` 前如果按 `42MHz` 算，你配出来的 1ms 定时中断实际变成了 0.5ms，整套时间基快了一倍！"
    },
    {
      "id": "v2-mcu-rcc-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "RCC",
        "时钟门控",
        "外设初始化",
        "排错"
      ],
      "question": "在手写寄存器或移植 STM32 驱动时，明明往 `GPIOB->MODER` 和 `SPI2->CR1` 写了配置值，但在调试器里读回来却发现寄存器全为 0、引脚毫无反应。最首要检查的一行代码是？",
      "options": [
        {
          "key": "A",
          "text": "是否开启了外部高速晶振 HSE 的时钟安全系统 CSS 监控开关"
        },
        {
          "key": "B",
          "text": "是否把整个芯片的 Flash 等待周期（Wait States）从 5 改成了 0"
        },
        {
          "key": "C",
          "text": "是否先通过 `RCC` 时钟使能寄存器打开了对应外设时钟门控"
        },
        {
          "key": "D",
          "text": "是否提前在链接脚本里把 `SPI2` 外设基地址标记为可写 SRAM 属性"
        }
      ],
      "answer": "C",
      "explanation": "STM32 为极致的功耗控制，复位后**几乎所有外设的时钟默认全部关闭（门控关断）**！时钟没打开时，外设内部触发器根本没有时钟沿，你对它的配置寄存器执行写入操作要么被总线静默忽略、读回全 0，要么直接触发 BusFault！所以任何外设驱动初始化的第一步永远是开 RCC 时钟（如 `__HAL_RCC_SPI2_CLK_ENABLE()`），并且记住写完 `RCC` 使能位后在高速 Cortex-M4 上最好补读回一次（HAL 库宏里的 `tmpreg = READ_BIT(...)`），防止总线流水线延迟导致紧接着写外设寄存器时时钟还没稳定到达。"
    },
    {
      "id": "v2-mcu-rcc-3",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "RCC",
        "HSE",
        "HSI",
        "UART波特率",
        "时钟漂移"
      ],
      "question": "一块 STM32 传感节点板子为了省 BOM 成本删掉了外部 8MHz 石英晶振（HSE），改用内部 RC 振荡器（HSI）经 PLL 倍频跑系统时钟，并用来做 115200bps UART 串口 Bootloader 升级。放到高低温环境箱测试时偶发串口乱码校验失败，最可能的根因是？",
      "options": [
        {
          "key": "A",
          "text": "HSI 是内部 RC 振荡器，随温度与电压漂移精度较差（可达 ±1%~±4%），超出 UART 累计采样容差致帧错"
        },
        {
          "key": "B",
          "text": "使用 HSI 时芯片硬件会自动关闭 UART 的奇偶校验与停止位检测模块，导致无法识别帧尾"
        },
        {
          "key": "C",
          "text": "STM32 的内部 HSI 时钟在硬件上无法接入 PLL 倍频器，导致系统时钟永远卡死在 8MHz 跑不动串口"
        },
        {
          "key": "D",
          "text": "HSI 频率太高导致 UART 采样时钟超过 115200bps 硬件上限，只需把波特率提高到 921600bps 即可解决"
        }
      ],
      "answer": "A",
      "explanation": "把时钟树和串口通信协议精准串联起来！异步串口 UART 没有时钟线，全靠收发双方各自按波特率定时采样 10 位一帧（1 起始 + 8 数据 + 1 停止），行业公认双方累计时钟误差必须控制在 **±2%~±3% 以内**（单边更苛刻）。外部无源石英晶振 HSE 精度通常在 **±10~50 ppm（0.005%）**，极其稳健；而内部 RC 振荡器 HSI 虽能接入 PLL（C 错），但在宽温（-40~85℃）下频偏可达 ±2%~±4%，叠加接收方误差很容易在最后一两个数据位或停止位采样漂移出帧错误（Framing Error）！因此涉及高速 UART、CAN、USB 的板子一般都必须焊外部石英晶振 HSE。\n\nB 纯属杜撰；D 刚好反了，波特率越高对时钟精度要求越不宽容（相对百分比误差虽不变但抗干扰边沿容限更窄）。"
    },
    {
      "id": "v2-mcu-tim-1",
      "category": "单片机与STM32/RTOS",
      "type": "text",
      "difficulty": 2,
      "tags": [
        "定时器",
        "PSC",
        "ARR",
        "计算推演"
      ],
      "question": "STM32F407 的通用定时器 `TIM3` 输入时钟为 `84 MHz`，预分频寄存器 `PSC = 8399`，自动重装载寄存器 `ARR = 499`（向上计数模式）。该定时器产生一次更新中断的周期是多少毫秒（ms）？（直接填数字）",
      "options": [],
      "answer": [
        "50",
        "50ms",
        "50 ms"
      ],
      "explanation": "牢记 STM32 定时器经典的 **`+1` 原则**（因为计数从 `0` 算起，`PSC=0` 是 1 分频、`ARR=0` 是计 1 个脉冲）：\n`T = (PSC + 1) × (ARR + 1) / f_clk = (8399 + 1) × (499 + 1) / 84,000,000 = 8400 × 500 / 84,000,000 = 4,200,000 / 84,000,000 = 0.05 s = 50 ms`！\n正好对应你天气时钟简历里“50 ms 周期扫描按键与 UI 状态机”的经典定周期配置。手算时最常丢分的就是忘记给 `PSC` 和 `ARR` 各自加 1。"
    },
    {
      "id": "v2-mcu-tim-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "定时器",
        "ARPE",
        "影子寄存器",
        "PWM",
        "波形毛刺"
      ],
      "question": "在 STM32 用定时器输出 PWM 调节背光亮度或驱动电机时，运行期间需要动态修改周期 `ARR`（或占空比 `CCR`）。为什么强烈建议开启预装载功能（`ARPE=1` / `OCxPE=1`）？如果不开预装载直接改小 `ARR`，最可能出现什么异常？",
      "options": [
        {
          "key": "A",
          "text": "不开启预装载会导致每次修改 `CCR` 都强制复位整个系统时钟树，造成串口同步丢包"
        },
        {
          "key": "B",
          "text": "若新 `ARR < CNT`，`CNT` 错过匹配点直奔 65535 溢出，拉出超长异常毛刺"
        },
        {
          "key": "C",
          "text": "开启预装载会让 PWM 输出频率自动翻倍，从而省去修改预分频器 `PSC` 的步骤"
        },
        {
          "key": "D",
          "text": "不开启预装载时 `ARR` 和 `CCR` 寄存器处于只读锁死状态，运行期间写入任何新值都会被硬件忽略"
        }
      ],
      "answer": "B",
      "explanation": "这就是影子寄存器（Shadow Register）在硬件定时控制里的核心价值！假设当前 `ARR = 1000`，计数器 `CNT` 已经数到了 `800`，此时你在软件里把 `ARR` 改成 `500`：如果没有开启预装载（`ARPE = 0`），新值 `500` 立刻生效到硬件比较器——此时 `CNT = 800` 已经**越过了 `500`**，永远匹配不上 `500`，只能傻傻地一路往上数到 `0xFFFF`（65535）回绕清零再从 0 数到 500！原本 1ms 的 PWM 瞬间拉出一个几十毫秒的巨型失控毛刺（驱动电机/开关电源时甚至可能烧管子）！开启预装载后，写入的 `500` 先暂存在预装载寄存器里，等当前周期正常走完产生更新事件（UEV）的一瞬间再无毛刺同步切入影子寄存器生效。"
    },
    {
      "id": "v2-mcu-tim-3",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "定时器",
        "死区时间",
        "互补PWM",
        "高级定时器"
      ],
      "question": "STM32 的高级定时器（如 `TIM1`/`TIM8`）相比通用定时器（如 `TIM2`/`TIM3`），专门增加了互补输出与硬件“死区时间（Dead-Time）”插入功能。死区时间最核心的物理保护目的是？",
      "options": [
        {
          "key": "A",
          "text": "在每个 PWM 周期末尾强制暂停 CPU 取指一段时间，以降低单片机内核的动态平均功耗"
        },
        {
          "key": "B",
          "text": "让定时器在计数溢出后自动等待 ADC 转换完成，避免 PWM 与 ADC 共享同一个 DMA 通道"
        },
        {
          "key": "C",
          "text": "防止 H 桥/半桥上下两个 MOS 管因开关关断延迟而在切换瞬间同时导通，造成电源到地直通短路烧毁"
        },
        {
          "key": "D",
          "text": "故意拉长按键扫描的时间间隔，在硬件层面替代 20ms 的软件按键消抖逻辑"
        }
      ],
      "answer": "C",
      "explanation": "功率 MOS 管/IGBT 不是理想开关，关断（Turn-off）需要几十到几百纳秒的延迟时间。在半桥驱动电路里，如果上管关断信号和下管导通信号严格反相、同时翻转，就会在上管还没彻底关断的那几百纳秒内下管已经导通了——母线电源直接穿过上下两管直通到地（Shoot-through），瞬间大电流炸管！高级定时器的硬件死区发生器会自动在两路互补 PWM 切换边缘插入一段“上下管**都关断**”的空白保护期（Dead-Time），并且配以刹车输入 `BKIN` 引脚，过流时无需 CPU 介入纳秒级硬关断 PWM。"
    },
    {
      "id": "v2-mcu-dma-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "DMA",
        "NDTR",
        "ST7789",
        "分块传输"
      ],
      "question": "在你的 STM32F407 天气时钟项目里，驱动 `240 × 320` 分辨率的 ST7789 屏幕（RGB565，每像素 1 个 16 位半字，共 `76800` 半字）用 SPI2+DMA1 整屏刷新时，你定位到一个硬件上限导致单次 DMA 启动刷不完整屏、必须分块传输。该硬件上限的直接根源是？",
      "options": [
        {
          "key": "A",
          "text": "STM32F407 的 SPI2 单次片选 CS 拉低期间最多只允许发送 32768 字节，超出硬件自动拉高 CS"
        },
        {
          "key": "B",
          "text": "DMA 数据项计数寄存器 `NDTR` 为 16 位无符号（最大 65535），单次传输无法装下 76800 个半字"
        },
        {
          "key": "C",
          "text": "ST7789 的 GRAM 显存被强制分成上下两半，每写完 65535 像素必须发一次硬件复位命令"
        },
        {
          "key": "D",
          "text": "FreeRTOS 的二值信号量计数值上限为 65535，超过该像素数会导致释放信号量时发生溢出"
        }
      ],
      "answer": "B",
      "explanation": "完美呼应你简历里亲手踩过并解决的真实亮点：`240 × 320 = 76800` 个 RGB565 半字（按字节算更是 `153600` 字节），而 STM32 DMA 控制器的 `SxNDTR`（Number of Data Register）只有 **16 位宽（`0 ~ 65535`）**！如果你直接把 `76800` 强塞进 `uint16_t` 长度参数，高位直接被截断成 `76800 - 65536 = 11264` 半字，结果屏幕每次只刷出顶部十几行就停了！所以必须按 ≤ 65535 半字（比如两块 38400 或按行分块）循环触发 DMA，并在每次 DMA 完成中断释放二值信号量衔接下一块，才能无缝完成整屏零轮询刷新。"
    },
    {
      "id": "v2-mcu-dma-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "DMA",
        "双缓冲",
        "半满中断",
        "UART"
      ],
      "question": "在高速串口持续接收数据流或 ADC 连续高速采样时，单缓冲区普通 DMA 容易出现“CPU 正在解析缓冲前半段、DMA 新一轮覆盖写进来”的数据撕裂问题。利用 DMA **循环模式（Circular）+ 半传输完成中断（HT）+ 传输完成中断（TC）** 实现乒乓双缓冲的核心机制是？",
      "options": [
        {
          "key": "A",
          "text": "HT 触发时硬件自动暂停 DMA 时钟直到 CPU 读完前半段，再由软件手动重启 DMA 搬运后半段"
        },
        {
          "key": "B",
          "text": "HT 时 CPU 读前半段且 DMA 写后半段；TC 时 CPU 读后半段且 DMA 回绕写前半段"
        },
        {
          "key": "C",
          "text": "DMA 循环模式会自动在堆上动态申请第二块新缓冲区，把旧缓冲区交给 CPU 慢慢解析后再 `free`"
        },
        {
          "key": "D",
          "text": "HT 和 TC 中断会把总线带宽加倍，使 CPU 和 DMA 能在同一时钟周期同时读写同一个字节地址"
        }
      ],
      "answer": "B",
      "explanation": "乒乓缓冲（Ping-Pong / Double Buffering）是嵌入式高速零丢包采集的王牌架构：把一块连续数组 `buf[2 * N]` 逻辑一分为二，开循环模式让 DMA 永不停歇地往里搬。当搬满前半段 `buf[0..N-1]` 时硬件触发 **HT（Half Transfer）** 中断，此时 DMA 无缝继续往后半段 `buf[N..2N-1]` 写，CPU 可以安心从容地把前半段拷走或做 FFT/滤波；当搬满后半段触发 **TC（Transfer Complete）** 时，DMA 立刻自动回绕去写前半段，CPU 接手处理后半段！只要 CPU 处理一半缓冲的耗时小于 DMA 填满另一半的时间，就能做到**连续无限流零丢包、零覆盖**（STM32F4 的 DMA 甚至还原生提供硬件双缓冲模式 `DBM`，直接配 `M0AR`/`M1AR` 两根独立指针自动切换）。"
    },
    {
      "id": "v2-mcu-dma-3",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "DMA",
        "STM32F407",
        "总线矩阵",
        "CCM RAM"
      ],
      "question": "在 STM32F407VET6 工程中，有人为了省主 SRAM，把 SPI2 刷屏缓冲区或串口 DMA 接收数组通过链接脚本放到了 64KB 的 **CCM RAM（`0x10000000`）** 中，结果启动 DMA 后屏幕全黑/接收全 0 且触发传输错误（TEIF）。最根本的硬件原因是？",
      "options": [
        {
          "key": "A",
          "text": "F407 的 CCM RAM 仅直连内核 D-Bus、未接 AHB 总线矩阵，DMA 物理无法访问"
        },
        {
          "key": "B",
          "text": "CCM RAM 仅支持 8 位单字节访问，不支持 ST7789 刷屏所需的 16 位半字 DMA 搬运"
        },
        {
          "key": "C",
          "text": "CCM RAM 的访问速度比主 SRAM 慢 4 倍，导致 SPI2+DMA1 在高频传输时发生超时溢出"
        },
        {
          "key": "D",
          "text": "CCM RAM 是只读存储区，只能存放常量字库而不能用于变量写入"
        }
      ],
      "answer": "A",
      "explanation": "这是 STM32F407 真实项目（尤其是 FreeRTOS 堆放哪儿、DMA 缓冲放哪儿）里极其著名的芯片级硬坑！STM32F407 总共 192KB RAM，其实分成 **128KB 主 SRAM（`0x20000000`）+ 64KB CCM RAM（Core Coupled Memory，`0x10000000`）**。翻看 F407 参考手册的 Bus Matrix 框图一眼震惊：CCM RAM 直接焊在 CPU 内核的 D-Bus 上（零等待极速，适合放 FreeRTOS 任务栈、算法临时变量），但 **DMA1 和 DMA2 根本没有连线通往 CCM RAM**！一旦把 DMA 缓冲区放进 CCM（比如把 FreeRTOS 堆全丢进 CCM 后又用 `pvPortMalloc` 分配了 DMA 缓冲），DMA 一访问立刻报 Transfer Error！同理，F407 上只有 **DMA2** 连了外设和内存双端口，**DMA1 不支持 Memory-to-Memory 搬运**，选错 DMA 控制器也会直接不干活。"
    },
    {
      "id": "v2-mcu-adc-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "ADC",
        "采样时间",
        "输入阻抗",
        "分压电阻"
      ],
      "question": "用 STM32 的 12 位 SAR 型 ADC 测量一块锂电池电压，硬件工程师为了极低待机功耗，选用了两颗 `1MΩ` 电阻做 1:1 分压直接接到 ADC 引脚（未加运放缓冲）。软件按最短采样时间（如 3 个 ADC 周期）连续采集后，发现读数始终比万用表实测值偏低一大截。最合理的硬件/软件联合排查结论是？",
      "options": [
        {
          "key": "A",
          "text": "外部高阻源（等效 500kΩ）对 ADC 内部采样电容充电 RC 时间常数太大，采样时间过短导致电容未充饱"
        },
        {
          "key": "B",
          "text": "12 位 ADC 最大只能测 1.0V 电压，电池分压后超过 1.0V 触发了内部钳位二极管削顶"
        },
        {
          "key": "C",
          "text": "ADC 采样周期设得越短精度越高，读数偏低是因为分压电阻功率太小发生了热漂移"
        },
        {
          "key": "D",
          "text": "分压电阻串联在 ADC 引脚上会把 12 位分辨率强制降为 8 位，必须把电阻换成电感分压"
        }
      ],
      "answer": "A",
      "explanation": "把模电 RC 充放电和 STM32 ADC 内部结构一串联就豁然开朗：SAR（逐次逼近型）ADC 内部有个几皮法（`C_ADC ≈ 4~8pF`）的采样保持电容。在采样开关合上的那几个 ADC 时钟周期里，外部信号源必须通过外部等效内阻 `R_AIN` 给这颗电容充电到误差 `< 0.5 LSB`！当外部用了两颗 `1MΩ` 分压时，戴维南等效内阻高达 `500kΩ`，RC 时间常数长达数微秒，你只给 3 个周期（不到 0.3μs）电容根本没充饱就开始量化，读数必然严重偏低且随通道切换串扰！软件上应拉长该通道的 **Sampling Time（如 480 周期）**，硬件上则在 ADC 引脚对地并联一颗 `0.1μF` 电荷蓄水电容，或加一级低功耗运放电压跟随器隔离阻抗。"
    },
    {
      "id": "v2-mcu-adc-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "ADC",
        "DMA",
        "多通道扫描",
        "数据寄存器"
      ],
      "question": "在 STM32 上开启规则组 ADC 多通道扫描模式（Scan Mode，依次采 CH0、CH1、CH2 三个通道）却**不使用 DMA**，软件只在转换结束中断里读 `ADC1->DR`，结果总是丢掉 CH0 和 CH1 的数据、只能读到 CH2。根本原因是？",
      "options": [
        {
          "key": "A",
          "text": "规则组只支持单通道采集，多通道采集必须强制改用注入组（Injected Group）才允许触发中断"
        },
        {
          "key": "B",
          "text": "`ADC1->DR` 是 8 位寄存器装不下 3 个通道，必须把 ADC 分辨率降成 6 位才能同时存下三路"
        },
        {
          "key": "C",
          "text": "整个规则组所有通道共用同一个数据寄存器 `ADC1->DR`，开启扫描后硬件自动连续覆盖，必须配合 DMA 搬运"
        },
        {
          "key": "D",
          "text": "STM32 硬件在扫描模式下会自动跳过前两个通道，只在最后一个通道才把结果写入 `DR`"
        }
      ],
      "answer": "C",
      "explanation": "STM32 的规则组（Regular Group）可以排长达 16 个通道的序列，但硬件只给了**唯一一个 16 位数据寄存器 `ADCx->DR`**（而注入组才有 4 个独立的 `JDR1~JDR4`）！在默认“整组扫描完才置位 EOC”模式下，CH0 采完写进 `DR` → 几微秒后 CH1 采完立刻把 `DR` 覆盖 → CH2 采完再把 `DR` 覆盖，等软件进中断读 `DR` 时早只剩最后一个通道 CH2 了！因此规则组多通道扫描的标准绝配就是 **ADC + DMA**（每转换完一个通道硬件自动发 DMA 请求，把 `DR` 按顺序搬进 `adc_buf[0], adc_buf[1], adc_buf[2]`），或者改用非连续单通道轮询/开 `EOCS` 单通道 EOC 中断。"
    },
    {
      "id": "v2-mcu-adc-3",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "ADC",
        "VREF",
        "LDO",
        "电源噪声",
        "单板硬件"
      ],
      "question": "一块 STM32 采集板直接用开关电源（Buck DCDC）输出的 3.3V 同时给数字内核 `VDD` 和模拟参考 `VDDA/VREF+` 供电，未做任何隔离滤波。实测发现传感器输入电压极其稳定，但 ADC 采样值末几位却剧烈跳动。最核心的根因与改进思路是？",
      "options": [
        {
          "key": "A",
          "text": "开关电源输出的是高频交流电而不是直流电，导致 ADC 内部比较器无法建立直流偏置工作点"
        },
        {
          "key": "B",
          "text": "ADC 采样值跳动是因为 `VDDA` 供电电流不足，只需把开关电源的额定输出电流从 1A 提高到 5A 即可彻底消除"
        },
        {
          "key": "C",
          "text": "Buck 开关电源纹波叠加数字内核瞬态电流噪声污染了 `VREF+`，导致量化尺子本身在抖动；模拟供电须用磁珠/LC 滤波或独立低噪声 LDO"
        },
        {
          "key": "D",
          "text": "STM32 12 位 ADC 在 3.3V 参考下理论固有误差就是 ±50 LSB，硬件改供电完全没有意义，只能靠软件丢弃低 6 位"
        }
      ],
      "answer": "C",
      "explanation": "这就是交接文档里专门提到的硬件与单片机串联典范：ADC 的转换公式是 `N = 4096 × V_in / V_ref`。`V_ref` 就是你手里量电压的**那把尺子**——12 位 ADC 在 3.3V 下 1 LSB 仅仅只有 **`0.81 mV`**！Buck 开关电源效率虽高，但输出纹波轻轻松松就有 20~50 mV，再加上 MCU 数字内核翻转产生的高频地弹噪声直接耦合进 `VDDA`，相当于尺子本身在上下狂抖几十个刻度，被测信号再稳，量出来的数字照样疯狂跳动！单板标准做法是：**DCDC 降压后经磁珠+退耦电容或再级联一颗高 PSRR 低噪声 LDO 专供 `VDDA/VREF+`（甚至独立基准源芯片如 REF3033）**，软件上再配合中值/滑动平均滤波进一步压低随机噪声。"
    },
    {
      "id": "v2-mcu-fls-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "Flash",
        "扇区擦除",
        "Bootloader",
        "NOR Flash"
      ],
      "question": "在 STM32F407 内部 NOR Flash 上做 Bootloader 串口升级或保存掉电参数时，关于 Flash 物理写入特性的描述，完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "STM32F407 的 512KB Flash 全部按均匀 1KB/页划分，每次擦除只需清除 1KB 数据即可"
        },
        {
          "key": "B",
          "text": "NOR Flash 支持按单字节任意把 `0` 改写为 `1`，因此更新参数只需直接覆写目标字节无需擦除"
        },
        {
          "key": "C",
          "text": "编程只能把 `1` 改为 `0`，要从 `0` 恢复 `1` 必须按整扇区擦除为全 `0xFF`"
        },
        {
          "key": "D",
          "text": "擦除 Flash 扇区后所有字节自动清零为 `0x00`，随后写入逻辑是把对应比特从 `0` 编程为 `1`"
        }
      ],
      "answer": "C",
      "explanation": "理解 NOR Flash 的物理底层（浮栅晶体管充放电）就不会写坏 Bootloader：擦除态是全 **`1`（`0xFF`）**，编程只能把 `1` 打成 `0`，绝不能把 `0` 直接改回 `1`——想把哪怕 1 个比特从 `0` 变回 `1`，必须把整个扇区整块擦成 `0xFF`！顺带盯紧 **A 选项是 STM32F103 迁移到 STM32F407 的超大陷阱**：F103 是均匀 1KB/2KB 页，但 **STM32F407VET6 的 512KB Flash 是不等长扇区**——Sector 0~3 各 **16KB**（合计正好 **64KB**，完美解释了你简历里为什么把 Bootloader 精准划为 64KB 占 Sector 0~3！）、Sector 4 是 **64KB**、Sector 5~7 各 **128KB**（合计 **448KB** 给 APP 区）！如果用 F103 的“按 2KB 擦页”思维去写 F407 升级，直接写崩。"
    },
    {
      "id": "v2-mcu-fls-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "Flash",
        "XIP",
        "总线阻塞",
        "中断延迟",
        "Bootloader"
      ],
      "question": "STM32F407VET6 属于单 Bank 内部 Flash 架构。当 Bootloader 正在 Flash 中执行代码并调用 `HAL_FLASHEx_Erase()` 擦除一个 128KB 的 APP 扇区（耗时可能达 1~2 秒）时，此时来了一个串口接收中断，CPU 会发生什么？",
      "options": [
        {
          "key": "A",
          "text": "单 Bank Flash 擦写时不可同时取指，CPU 被总线挂起，中断须等擦完才响应"
        },
        {
          "key": "B",
          "text": "触发串口中断会直接中止 Flash 擦除并报写入错误，导致该扇区变成半擦除损坏状态"
        },
        {
          "key": "C",
          "text": "串口中断正常零延迟执行，因为中断向量表和全部 ISR 代码默认在上电时就已经自动搬进了 SRAM"
        },
        {
          "key": "D",
          "text": "Flash 控制器会自动暂停擦除流程先去服务串口中断，等中断返回后再无缝继续刚才的擦除动作"
        }
      ],
      "answer": "A",
      "explanation": "这直接解释了你做 Bootloader 串口升级时为什么必须采用**“逐包 ACK / 先发擦除指令等板端擦完回 ACK 再发数据包”**的握手机制！STM32F407 单 Bank Flash 同一时刻不能既擦写又供 CPU 取指（Read-While-Write 只在双 Bank 芯片跨 Bank 时才支持）：只要一启动扇区擦除，Flash 总线立刻拉住等待状态（Stall）直到擦除完成（128KB 扇区最坏可达 1~2 秒！）。在此期间若中断代码还在 Flash 中，CPU 根本取不到中断指令，如果上位机不等 ACK 一直狂发数据，UART 硬件 FIFO 瞬间溢出丢包！此外擦写前还得喂饱独立看门狗 IWDG，否则擦 128KB 扇区耗时超过看门狗周期会直接把板子咬复位！\n\n若真的必须在擦 Flash 期间保持高频中断响应，只能把相关 ISR 和向量表搬到 SRAM 里运行。"
    },
    {
      "id": "v2-mcu-fls-3",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "Flash",
        "断电保护",
        "Bootloader",
        "防变砖"
      ],
      "question": "你的天气时钟 Bootloader 支持“升级中途断电后重新上电仍可再次进入引导区完成升级，不会变砖”。在以下几种 Flash 擦写与升级标志更新顺序中，唯一能严格保证任意时刻断电都不变砖的是？",
      "options": [
        {
          "key": "A",
          "text": "直接把新 APP 覆盖写进旧 APP 扇区而不擦标志，靠重启后自动跳转到 `0x08010000` 检验能否跑通"
        },
        {
          "key": "B",
          "text": "先擦除/清除 APP 固件完整标志 → 擦除并逐包写入 APP 区 → 整包 CRC 校验通过后再写“固件完整标志”"
        },
        {
          "key": "C",
          "text": "先提前写入“固件完整标志” → 再擦除旧 APP 扇区 → 逐包写入新 APP 并校验每包 ACK"
        },
        {
          "key": "D",
          "text": "先擦除 Bootloader 扇区写新引导 → 再擦 APP 扇区 → 写完新 APP 后写入完整标志"
        }
      ],
      "answer": "B",
      "explanation": "把“任意一条指令处突然拔电源”当成终极测试条件，反推一遍状态机就一清二楚：\n1. Bootloader 本身（前 64KB）升级期间**绝不自擦**（D 拔电直接变砖），每次上电硬件必然先稳稳进 Bootloader；\n2. 进入升级写新固件前，**第一步先清掉旧的“APP 完整标志”**（或置为“升级中”），然后再去擦除/烧写 APP 扇区；\n3. 直到 375KB 固件全部收完、**整包 CRC 校验 100% 通过后，最后一步才把“固件完整标志”写回 Flash**！\n这样无论在擦除中、写到一半、还是最后一包前突然断电，重启后 Bootloader 一查“完整标志无效”，绝不会盲目跳进残缺 APP，而是老老实实留在引导区等待上位机重新升级，彻底杜绝变砖！\n\nC 和 A 在写到一半断电后，旧的“完整标志”还在，重启时 Bootloader 以为 APP 完好无损一头跳进半截代码里直接锁死变砖。"
    },
    {
      "id": "v2-mcu-lpm-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "低功耗",
        "Sleep",
        "Stop",
        "Standby"
      ],
      "question": "对比 STM32 的三种经典低功耗模式（Sleep 睡眠、Stop 停机、Standby 待机），关于功耗、内存保持与唤醒后程序执行位置的说法，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "Sleep 仅停内核时钟且任意中断可唤醒；Stop 停主时钟但保留 SRAM/寄存器；Standby 丢 SRAM 唤醒等价复位"
        },
        {
          "key": "B",
          "text": "Sleep 模式的待机功耗最低（微安级），因为内核和所有外设电源域都已彻底断电关闭"
        },
        {
          "key": "C",
          "text": "Stop 模式会清空全部 SRAM 数据，唤醒后必须从 `Reset_Handler` 重新加载整个固件再进 `main`"
        },
        {
          "key": "D",
          "text": "Standby 模式可以通过任意串口接收中断或 EXTI 引脚唤醒，且唤醒后直接从 `WFI` 下一条指令继续执行"
        }
      ],
      "answer": "A",
      "explanation": "把 STM32 三级低功耗按“关掉多少东西”分层记，一辈子忘不掉：\n- **Sleep（睡眠）**：只停 CPU 内核时钟，外设全活，任意中断/事件微秒级瞬间唤醒，从 `WFI/WFE` 下一条接着跑（功耗毫安级）；\n- **Stop（停机）**：关掉 1.2V 域主时钟（HSE/HSI/PLL 全停），但**主供电还在，SRAM 和外设寄存器内容全部保留**，由 EXTI/RTC 等外部事件唤醒，同样从 `WFI` 下一条接着跑（功耗几十微安级）；\n- **Standby（待机）**：彻底关断 1.2V 稳压器，**主 SRAM 和寄存器全丢**（仅备份域 BKP/RTC 靠 VBAT 保活），只能由 WKUP 引脚、RTC 闹钟、IWDG 或 NRST 唤醒，醒来直接等价芯片上电复位从头跑（功耗 1~2 微安级）。"
    },
    {
      "id": "v2-mcu-lpm-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "低功耗",
        "Stop模式",
        "HSI",
        "PLL",
        "时钟恢复"
      ],
      "question": "一块跑在 168MHz（HSE + PLL）的 STM32F407 节点进入 Stop 模式后，被按键 EXTI 外部中断成功唤醒。唤醒后主循环照常跑起来了，但串口打印全变乱码，原本 1 秒闪一次的 LED 慢得像 10 秒闪一次。最直接的根因是？",
      "options": [
        {
          "key": "A",
          "text": "按键 EXTI 唤醒后 CPU 会自动降频为 32.768kHz LSI 运行，直到下次硬件复位才恢复"
        },
        {
          "key": "B",
          "text": "Stop 模式会把内部 Flash 读等待周期永久清零，导致 CPU 每执行一条指令都要停顿等待"
        },
        {
          "key": "C",
          "text": "Stop 模式唤醒后系统时钟硬件默认切回内部 16MHz HSI 且 PLL 保持关闭，未重新配置时钟树"
        },
        {
          "key": "D",
          "text": "Stop 模式丢失了 SRAM 中存放的波特率变量，导致唤醒后串口分频系数全部归零"
        }
      ],
      "answer": "C",
      "explanation": "这是 STM32 低功耗实战排名第一的必踩神坑！进入 Stop 模式时硬件会自动关闭 HSE 和 PLL 省电；当 EXTI/RTC 把芯片从 Stop 叫醒时，CPU 为了快速启动，**硬件强制把系统时钟切回内部 HSI（F407 为 16MHz，F103 为 8MHz），并不会自动帮你重启 HSE 和 PLL**！此时外设（UART 波特率除数 `BRR`、定时器 `PSC/ARR`）还按原来 168MHz 算出来的配置在跑，实际主频暴跌 10.5 倍，串口波特率瞬间偏离 10 倍变成一堆乱码，1 秒定时拉长成 10.5 秒！修法铁律：**退出 Stop 模式的下一行代码，必须立刻重新调用 `SystemClock_Config()` 恢复 HSE + PLL**。"
    },
    {
      "id": "v2-mcu-lpm-3",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "低功耗",
        "WFI",
        "SysTick",
        "伪睡眠",
        "排错"
      ],
      "question": "在 STM32 裸机程序里，想在无事可做时调用 `__WFI()` 进入 Stop 模式深度省电，但在示波器上看电流刚掉下去不到 1ms 就立刻被唤醒弹回来，根本睡不着。排查后确认外部按键和外设都没触发，最隐蔽的罪魁祸首是？",
      "options": [
        {
          "key": "A",
          "text": "STM32 硬件规定 Stop 模式最长只能持续 1ms，到期后硬件会强制触发看门狗唤醒芯片"
        },
        {
          "key": "B",
          "text": "进入 Stop 前忘记关闭或挂起 1ms 周期的 SysTick 中断（及未清残留 EXTI 挂起位），瞬间把芯片叫醒"
        },
        {
          "key": "C",
          "text": "进入 Stop 模式只能用 `__WFE()` 指令，使用 `__WFI()` 在 Cortex-M4 上只支持 Sleep 无法进 Stop"
        },
        {
          "key": "D",
          "text": "因为 `main()` 函数里开了 `while (1)` 循环导致芯片在执行 `__WFI()` 前自动跳出了低功耗"
        }
      ],
      "answer": "B",
      "explanation": "很多工程师在 HAL 工程里调 `HAL_PWR_EnterSTOPMode()` 后发现板子根本没睡着，九成都是被 **1ms 的 SysTick 中断**或者**进睡眠前没清掉的挂起中断标志（Pending Bit）**瞬间叫醒了！HAL 库初始化时默认把 1ms 的 `SysTick` 开着，哪怕是进 Stop（尤其在先误进了 Sleep 或有中断刚挂起的一瞬间），只要 NVIC 里有挂起的中断请求，`__WFI()` 就会当场跳过睡眠直接醒来！因此标准进 Stop 流程前务必先调 `HAL_SuspendTick()` 暂停 SysTick、清干净外设与 EXTI 的 Pending 标志位，唤醒恢复时钟后再调 `HAL_ResumeTick()`。"
    },
    {
      "id": "v2-mcu-wdg-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "看门狗",
        "IWDG",
        "WWDG",
        "时钟源"
      ],
      "question": "对比 STM32 的独立看门狗（IWDG）和窗口看门狗（WWDG），关于时钟源、触发条件与适用场景的对比，完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "WWDG 使用独立 LSI 时钟且可以在 Stop 模式下继续运行；IWDG 挂在 APB1 上，一旦主时钟停振就失效"
        },
        {
          "key": "B",
          "text": "WWDG 喂狗越频繁越安全，只要在计数器归零前任意时刻提前喂狗就绝不会触发系统复位"
        },
        {
          "key": "C",
          "text": "IWDG 用独立内部低速 LSI 时钟（主时钟挂了仍能复位）；WWDG 用 APB1 时钟且要求在上下窗口内喂狗防跑飞过快"
        },
        {
          "key": "D",
          "text": "IWDG 一旦启动可以在运行期间随时通过软件清零控制寄存器关闭，适合需要进入 Stop 模式的低功耗节点"
        }
      ],
      "answer": "C",
      "explanation": "两只“狗”各司其职：\n- **IWDG（独立看门狗）**：靠独立的内部约 32kHz/40kHz LSI RC 时钟驱动，哪怕外部晶振被静电打停、主时钟完全死掉，它照样能把芯片咬复位；注意 **IWDG 一旦开启，除了芯片复位外软件无法关闭**（D 错，这也是用 IWDG 配合超长 Stop 睡眠时的经典矛盾点，需靠 RTC 定时醒来喂狗或配置选项字节冻结 Stop 下 IWDG）；\n- **WWDG（窗口看门狗）**：挂在 APB1 时钟上，既有**下窗口**（不能太晚，防死循环）又有**上窗口**（不能太早喂，B 错！防程序跑飞意外落进一个不停喂狗的小循环里），且在快咬人前还能产生一次“早期唤醒中断 EWI”让你抢救保存关键故障现场日志。"
    },
    {
      "id": "v2-mcu-wdg-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "看门狗",
        "假活",
        "定时器中断",
        "FreeRTOS",
        "架构设计"
      ],
      "question": "某 STM32 + FreeRTOS 设备的网络任务和采集任务因为死锁已经彻底卡死，但开启了独立看门狗 IWDG 却始终没有复位重启设备。审查代码发现喂狗语句 `HAL_IWDG_Refresh(&hiwdg)` 写在了 100ms 的 `TIM2_IRQHandler` 定时器中断里。导致“假活”不复位的根因及正确架构是？",
      "options": [
        {
          "key": "A",
          "text": "因为 `TIM2` 中断优先级太低导致喂狗函数没执行，把 `TIM2` 设为最高优先级 0 就能让看门狗正常检测死锁"
        },
        {
          "key": "B",
          "text": "独立看门狗在 FreeRTOS 环境下只能由空闲任务（Idle Task）自动喂狗，任何用户任务或中断都不能操作 IWDG"
        },
        {
          "key": "C",
          "text": "因为 IWDG 硬件限制单次超时最长只有 10ms，100ms 喂一次早就失效进入了保护旁路模式"
        },
        {
          "key": "D",
          "text": "任务死锁不影响硬件定时器中断照常触发，中断无脑喂狗掩盖了业务卡死；应由各核心任务上报心跳位，统一在监控任务汇总喂狗"
        }
      ],
      "answer": "D",
      "explanation": "这是嵌入式面试官极其偏爱的“看你有没有真实产品经验”的架构题！把喂狗直接塞进硬件定时中断里等于**自欺欺人**：哪怕主循环或 RTOS 所有业务任务早就因为互斥锁死锁、I2C 死等彻底僵死，只要中断没关，硬件定时器照样每 100ms 准时进来帮着喂狗，设备对外像一块砖头却永远不重启！\n\n正确的多任务看门狗监控架构（软件看门狗 / 任务心跳汇合）：给采集、显示、网络等每个核心任务分配一个事件组 bit（如 bit0/bit1/bit2），各任务每跑完一轮真实业务就置位自己的 bit；由一个低优先级的看门狗监控任务定期检查——**只有所有核心任务的 bit 全部齐了，才清零事件组并真正喂一次硬件 IWDG**！只要任意一个核心任务卡死，标志集不齐就停止喂狗，超时自动硬复位自救。"
    },
    {
      "id": "v2-mcu-wdg-3",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "IWDG",
        "计算推演",
        "超时时间",
        "Bootloader"
      ],
      "question": "STM32F407 的 IWDG 时钟源 LSI 标称 `32 kHz`，若配置预分频系数为 `64`（寄存器 PR 对应 ÷64），重装载值 `RLR = 999`。则该看门狗的标称超时时间约为多少秒？",
      "options": [
        {
          "key": "A",
          "text": "约 `2.0` 秒"
        },
        {
          "key": "B",
          "text": "约 `1.0` 秒"
        },
        {
          "key": "C",
          "text": "约 `4.0` 秒"
        },
        {
          "key": "D",
          "text": "约 `0.5` 秒"
        }
      ],
      "answer": "A",
      "explanation": "套用看门狗超时公式：`T_out = (Prescaler × (RLR + 1)) / f_LSI = (64 × 1000) / 32000 = 2.0 s`！工程实战别忘了一个隐藏大坑：内部 LSI RC 振荡器精度极差（STM32F407 数据手册标明 LSI 范围高达 **17 kHz ~ 47 kHz**！），当实际 LSI 偏快到 47kHz 时，你以为 2.0 秒的超时实际 **1.36 秒**就会咬人！所以在做 Bootloader 擦写 128KB Flash 扇区（耗时 1~2 秒）前，要么把 IWDG 超时留足 2 倍以上余量（如 4~8 秒），要么在擦每个扇区前都专门喂一次狗。"
    },
    {
      "id": "v2-mcu-boot-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "启动流程",
        "startup.s",
        "Reset_Handler",
        "Cortex-M"
      ],
      "question": "STM32F407 上电复位后，从硬件释放复位引脚到进入用户 `main()` 函数之间，标准执行顺序完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "硬件从 `0x08000000` 载入 `PC`、从 `0x08000004` 载入 `MSP` → 先执行 `main()` → 退出 `main()` 后再执行 `SystemInit`"
        },
        {
          "key": "B",
          "text": "芯片上电自动把全部 Flash 拷贝到 SRAM → 直接在 SRAM 中运行 `SystemInit` → 再跳回 Flash 执行 `main()`"
        },
        {
          "key": "C",
          "text": "`0x08000000` 载入 `MSP`、`+4` 载入 `PC` → `Reset_Handler` → `SystemInit` → 搬 `.data` 清 `.bss` → `main`"
        },
        {
          "key": "D",
          "text": "硬件直接从 `0x08000000` 取指执行 `main()` 函数 → 在 `main()` 里才初始化 `MSP` 栈指针并清空 `.bss` 段"
        }
      ],
      "answer": "C",
      "explanation": "这是面试必考的“从上电到 `main()` 发生了什么”全景链路，建议背得滚瓜烂熟：\n1. 根据 `BOOT0/BOOT1` 引脚电平，将对应启动介质（正常为主 Flash `0x08000000`）别名映射到 `0x00000000`；\n2. 硬件自动从地址 `0x00000000` 读第一个字送入主栈指针 **`MSP`**，从 `0x00000004` 读第二个字送入 **`PC`**（即 `Reset_Handler`）；\n3. `Reset_Handler`（位于 `startup_stm32f407xx.s`）先调用 `SystemInit()` 配置基础时钟/FPU/向量表；\n4. 调用 C 运行时入口 `__main`（Keil）或启动汇编循环（GCC）：把 `.data` 初值从 Flash 搬到 SRAM、把 `.bss` 整段清零，初始化库环境；\n5. 最后才正式跳入你写的 `main()`！"
    },
    {
      "id": "v2-mcu-boot-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "启动模式",
        "BOOT0",
        "ISP",
        "硬件电路"
      ],
      "question": "在 STM32 硬件单板调试中，正常运行时把 `BOOT0` 拉低到 GND（主 Flash 启动）。当需要通过芯片出厂自带的串口/USB 引导程序（System Memory ISP）救砖烧录固件时，上电瞬间的 `BOOT0` 与 `BOOT1` 电平应如何配置？",
      "options": [
        {
          "key": "A",
          "text": "`BOOT0 = 1, BOOT1 = 1`（从芯片出厂固化的 System Memory 系统存储器启动）"
        },
        {
          "key": "B",
          "text": "`BOOT0 = 1, BOOT1 = 0`（从芯片出厂固化的 System Memory 系统存储器启动）"
        },
        {
          "key": "C",
          "text": "`BOOT0` 悬空浮空、`BOOT1 = 0`，芯片自动检测串口是否有上位机握手信号"
        },
        {
          "key": "D",
          "text": "`BOOT0 = 0, BOOT1 = 1`（从片内 SRAM 启动）"
        }
      ],
      "answer": "B",
      "explanation": "记住 STM32 经典的三态启动表（硬件仅在复位释放后的第 4 个 `SYSCLK` 上升沿锁存 `BOOT0/BOOT1`）：\n- `BOOT0 = 0`（`BOOT1` 任意 `X`）：**主 Flash 存储器**（正常跑程序）；\n- `BOOT0 = 1, BOOT1 = 0`：**System Memory**（ST 出厂写死在 ROM 里的官方 Bootloader，支持串口/USB DFU/I2C/CAN 救砖烧录，哪怕把 SWD 引脚配错成普通 GPIO 锁死了也能救回来！）；\n- `BOOT0 = 1, BOOT1 = 1`：**内置 SRAM**（调试专用）。\n注意 C 项悬空是大忌——单板上 `BOOT0` 必须加 10kΩ 下拉电阻，否则悬空受干扰偶尔误进 System Memory 表现为“板子偶发不开机”。"
    },
    {
      "id": "v2-mcu-boot-3",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "启动流程",
        "FPU",
        "SystemInit",
        "HardFault"
      ],
      "question": "在 STM32F407（Cortex-M4F，带硬件单精度 FPU）的 Keil 工程中勾选了 `Use Single Precision FPU`，但自己精简 `startup.s` 时不小心删掉了 `SystemInit()` 里开启 `SCB->CPACR |= ((3UL << 20) | (3UL << 22))` 的代码。上电后只要一运行到第一句浮点运算（如 `float t = raw * 0.01f;`），立刻触发 HardFault（`CFSR.NOCP = 1`）。根因是？",
      "options": [
        {
          "key": "A",
          "text": "M4F 复位后 FPU（CP10/11）默认关闭，未开权限执行浮点指令触发 `NOCP`"
        },
        {
          "key": "B",
          "text": "`CFSR.NOCP` 表示 Flash 校验和错误，说明浮点常数表烧录时发生了比特翻转"
        },
        {
          "key": "C",
          "text": "STM32F407 的硬件 FPU 必须在开启 FreeRTOS 调度器之后才能使能，裸机阶段禁止执行浮点指令"
        },
        {
          "key": "D",
          "text": "因为 `0.01f` 默认按双精度 `double` 编译，而 F407 硬件只支持单精度导致指令解码失败"
        }
      ],
      "answer": "A",
      "explanation": "把你简历里的“Cortex-M 异常模型与 HardFault 定位（CFSR/HFSR）”和芯片启动流程无缝串起来！Cortex-M4F 上电后为了省电，协处理器 **CP10 和 CP11（也就是硬件 FPU）默认关闭**。编译器因为你勾选了硬件 FPU，直接生成了 `VMUL.F32` 等 VFP 浮点指令；CPU 一执行发现 FPU 没打开，立刻抛出 **UsageFault** 并在 `CFSR` 里把 **`NOCP`（No Coprocessor）** 位置 1（由于默认未单独使能 UsageFault，直接升级成 HardFault）！以后用 pyOCD 抓到 `CFSR` 里 `NOCP=1`，一秒就能定位到 FPU 没开（在 `SystemInit()` 里把 `SCB->CPACR` 的 bit[23:20] 全置 1 赋予全权访问即可）。"
    },
    {
      "id": "v2-mcu-rtos-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "FreeRTOS",
        "任务调度",
        "抢占",
        "时间片"
      ],
      "question": "在 FreeRTOS 默认配置（`configUSE_PREEMPTION = 1` 且 `configUSE_TIME_SLICING = 1`）下，关于任务优先级与调度规则，下列说法完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "只要高优先级任务不主动调用 `vTaskDelay()`，同优先级的其他就绪任务就永远无法获得 CPU 运行机会"
        },
        {
          "key": "B",
          "text": "FreeRTOS 与 NVIC 保持一致，任务优先级数值 0 为最高优先级，空闲任务 Idle 优先级为 `configMAX_PRIORITIES`"
        },
        {
          "key": "C",
          "text": "处于挂起态（Suspended）的任务在等待的队列收到新数据后，会被内核自动唤醒切回就绪态"
        },
        {
          "key": "D",
          "text": "FreeRTOS 任务优先级数值越大优先级越高（与 NVIC 刚好相反）；高优先级就绪任务可立即抢占低优先级，同优先级按时间片轮转"
        }
      ],
      "answer": "D",
      "explanation": "嵌入式笔面试最爱故意混淆的两个优先级方向：**NVIC 中断优先级数字越小越高（0 最高），而 FreeRTOS 任务优先级数字越大越高（0 是最低的 Idle 空闲任务优先级）**！记住这个反差绝不丢分。此外，开启时间片轮转时，**同优先级**的多个就绪任务会在每次 SysTick 节拍时轮流切跑（故 A 错）；而**阻塞态（Blocked）**和**挂起态（Suspended）**的本质区别在于：阻塞态是在等超时或信号量/队列事件，条件一到自动醒来；挂起态是被 `vTaskSuspend()` 强制冻结，**不响应任何超时或队列事件**，只能靠别人显式调用 `vTaskResume()` 解冻（故 C 错）。"
    },
    {
      "id": "v2-mcu-rtos-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "FreeRTOS",
        "vTaskDelay",
        "vTaskDelayUntil",
        "周期控制"
      ],
      "question": "在你的 STM32F407 FreeRTOS 天气时钟中，想让按键扫描或传感器采集任务**严格每隔 50ms** 执行一次，即使某轮任务主体代码实际耗时在 2ms~12ms 之间波动，也要求长期节拍不累积漂移。应选用哪个延时 API，为什么？",
      "options": [
        {
          "key": "A",
          "text": "选用 `vTaskDelay(pdMS_TO_TICKS(50))`，它会自动扣除任务主体执行耗时来保证绝对 50ms 周期"
        },
        {
          "key": "B",
          "text": "选 `vTaskDelayUntil`，按绝对时间基准推进，彻底消除任务耗时波动引起的周期漂移"
        },
        {
          "key": "C",
          "text": "在任务循环里用 `HAL_Delay(50)`，因为硬件定时比 FreeRTOS 软件节拍更精确且能释放 CPU"
        },
        {
          "key": "D",
          "text": "两者完全等价，唯一区别是 `vTaskDelayUntil` 只能用于优先级大于 5 的任务"
        }
      ],
      "answer": "B",
      "explanation": "把相对延时和绝对延时的时间轴画出来一眼秒懂：\n- `vTaskDelay(50)` 是**相对延时**——从调用这一刻往后睡满 50ms。如果任务主体干活花了 10ms，那实际周期就变成了 `10 + 50 = 60ms`，每次都会把耗时累积进去越漂越慢；\n- `vTaskDelayUntil(&xLastWakeTime, 50)` 是**绝对周期延时**——它记录上次唤醒的时间点 `T0`，睡到 `T0 + 50ms` 准时醒来并自动更新 `xLastWakeTime += 50ms`！只要任务干活没超过 50ms，不管干活花了 2ms 还是 12ms，唤醒时刻始终死死咬住 `0ms, 50ms, 100ms, 150ms...` 零累积漂移！\n\nC 项是 FreeRTOS 大忌：`HAL_Delay` 是死等轮询，会霸占 CPU 阻止同/低优先级任务运行！"
    },
    {
      "id": "v2-mcu-rtos-3",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "FreeRTOS",
        "任务饥饿",
        "空闲任务",
        "看门狗",
        "架构"
      ],
      "question": "在 FreeRTOS 中，你把独立传感器任务优先级设为 `6`（高于网络任务和空闲任务 Idle）。如果不小心在传感器任务主循环里少写了一个 `vTaskDelay()` 或阻塞等待队列的语句（变成纯空转轮询），会立刻引发什么连锁故障？",
      "options": [
        {
          "key": "A",
          "text": "任务永不阻塞霸占 100% CPU，低优先级任务与 Idle 全饿死，已删任务栈也无法回收"
        },
        {
          "key": "B",
          "text": "空闲任务 Idle 拥有最高系统隐藏优先级，绝不会受任何用户高优先级任务空转的影响"
        },
        {
          "key": "C",
          "text": "FreeRTOS 调度器会在 10 个时间片后自动把高优先级传感器任务降级为 0，确保低优先级任务能跑"
        },
        {
          "key": "D",
          "text": "传感器任务只占满一个时间片（1ms）就会被硬件强制挂起，不会影响其他低优先级网络任务"
        }
      ],
      "answer": "A",
      "explanation": "记住 RTOS 实时调度的冷酷铁律：**只要最高优先级的就绪任务不主动放弃 CPU（通过阻塞等待队列/信号量/事件组或调用 `vTaskDelay`），调度器就绝不会把 CPU 让给任何低优先级任务！** FreeRTOS 没有 Linux 那种“公平调度动态降权”（故 C、D 错）。结果优先级 `< 6` 的显示任务、网络任务、按键任务全部死寂，连优先级为 0 的 **Idle 空闲任务**都跑不到——而 FreeRTOS 里调用 `vTaskDelete()` 删掉的任务栈和 TCB 控制块，恰恰是靠 **Idle 任务**负责释放的，Idle 饿死甚至会直接导致内存泄漏！写 RTOS 任务第一铁律：每个高优先级任务的主循环里必须有**明确的阻塞点**。"
    },
    {
      "id": "v2-mcu-ipc-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "FreeRTOS",
        "消息队列",
        "值拷贝",
        "架构优化"
      ],
      "question": "在你的 FreeRTOS 天气时钟中，你排查出“工作队列被 ESP32 网络 HTTP 请求长时间占用，导致 AHT20 传感器采集最大延迟 12 秒”，并通过“拆分独立传感器任务（优先级 6 / 栈 512 words / 队列深度 8）”把最大延迟压降到约 3 秒。关于 FreeRTOS 消息队列的特性及该架构优化，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "FreeRTOS 队列只支持传递指针不支持拷贝结构体，因此传感器和网络共用队列时会发生结构体地址覆盖"
        },
        {
          "key": "B",
          "text": "只要把原工作队列深度从 8 加大到 100，就能彻底消除网络请求阻塞传感器采集的 12 秒延迟"
        },
        {
          "key": "C",
          "text": "传感器任务优先级高于网络任务后，即使两者仍共用同一条工作队列也能自动跳过排在前面的网络任务"
        },
        {
          "key": "D",
          "text": "队列默认**值拷贝**；快慢业务共用单工作队列会队头阻塞，应按实时性拆独立任务"
        }
      ],
      "answer": "D",
      "explanation": "直接把你的简历王牌优化案例升华成标准 RTOS 架构考点！\n1. FreeRTOS 队列默认是**值拷贝**（把结构体字节拷进队列内部环形内存，发完发送方的局部变量即可复用，大块数据才手动传指针+静态池避免大拷贝）；\n2. 原先所有软件定时器都把“发 HTTP 请求（耗时几秒~十几秒）”和“读 AHT20（仅几十毫秒）”往同一条 FIFO 工作队列里扔、由同一个工作任务串行消费——一旦网络卡住 12 秒，排在后面的采集工作项根本轮不到执行（典型的 **Head-of-Line 队头阻塞**），加大队列深度（B 错）只会让排队更长、延迟更惨！拆分出高优先级独立传感器任务和独立队列后，即使网络任务在等 ESP32 回复阻塞着，传感器任务也能毫秒级抢占执行，延迟断崖式下降！"
    },
    {
      "id": "v2-mcu-ipc-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "FreeRTOS",
        "互斥量",
        "二值信号量",
        "优先级翻转"
      ],
      "question": "在多任务共享同一条 I2C 总线（如任务 H 高优先级读紧急传感器、任务 L 低优先级读普通传感器、任务 M 中优先级做屏幕 UI 渲染）时，必须用 **互斥量（Mutex）** 而不能用 **二值信号量（Binary Semaphore）** 来保护总线。最核心的底层机制差异是？",
      "options": [
        {
          "key": "A",
          "text": "互斥量内置**优先级继承**机制：当 H 等 L 持有的锁时，内核临时把 L 优先级抬升到 H，防止被 M 抢占造成无界优先级翻转"
        },
        {
          "key": "B",
          "text": "二值信号量只能被释放一次且不能循环使用，而互斥量支持反复获取与释放"
        },
        {
          "key": "C",
          "text": "互斥量在获取失败时采用关中断忙等自旋，比二值信号量阻塞切换响应快得多"
        },
        {
          "key": "D",
          "text": "互斥量可以直接在 DMA 完成中断里调用 `xSemaphoreGiveFromISR()` 释放，而二值信号量禁止在中断中使用"
        }
      ],
      "answer": "A",
      "explanation": "“优先级翻转 + 优先级继承”是 RTOS 面试 100% 必问之王！还原现场：低优先级 L 先拿了 I2C 锁 → 高优先级 H 醒来也要用 I2C，被阻塞等 L 放锁 → 此时中优先级 M（压根不用 I2C，比如渲染界面）就绪了，因为 M 优先级高于 L，直接把 L 抢占挤到一边！结果变成了 **M 压着 L、L 拖着 H**，最高优先级的 H 反而被中优先级 M 无限期拖死，这就是**无界优先级翻转**（当年火星探路者号就栽在这上面）！\n\n使用 **Mutex 互斥量**时，内核发现高优先级 H 在等 L 的锁，立刻临时把 L 的优先级**继承抬升到和 H 一样高**，M 再也抢不动 L，L 迅速读完 I2C 放锁恢复原优先级，H 立刻接手！顺带牢记 **D 选项是个超级反置考点**：正是因为互斥量有“持有者所有权 + 优先级继承”，**FreeRTOS 严禁在 ISR 中使用互斥量**！中断到任务的事件同步（如你 SPI2+DMA1 完成通知显示任务）必须用**二值信号量**或**任务通知**！"
    },
    {
      "id": "v2-mcu-ipc-3",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "FreeRTOS",
        "队列",
        "传指针",
        "生命周期",
        "工程踩坑"
      ],
      "question": "在天气时钟工程里，网络任务收到 1KB 的 JSON 报文，不想把 1KB 整块拷贝进队列，于是创建了 `sizeof(char *)` 宽度的指针队列，并在网络任务里写：\n```c\nvoid net_task(void *arg) {\n    char json_buf[1024];\n    while (1) {\n        recv_http(json_buf);\n        char *p = json_buf;\n        xQueueSend(g_msg_q, &p, portMAX_DELAY);\n        // 紧接着下一轮循环马上又开始 recv_http(json_buf)！\n    }\n}\n```\n运行后显示任务经常解析出半截错乱的 JSON，根本原因及正确做法是？",
      "options": [
        {
          "key": "A",
          "text": "队列仅拷贝了指针地址，消费未完即被下轮覆写；应改用静态多槽池移交所有权"
        },
        {
          "key": "B",
          "text": "只需把 `char json_buf[1024]` 加上 `static` 修饰移到 `.bss` 段，就能彻底避免被下一轮覆盖"
        },
        {
          "key": "C",
          "text": "`xQueueSend(g_msg_q, &p, ...)` 传了二级指针 `&p` 语法错误，必须去掉 `&` 直接传 `p` 才能传递指针值"
        },
        {
          "key": "D",
          "text": "FreeRTOS 队列禁止存放指向任务栈的指针，内核会在入队时把栈地址强制清零为 `NULL`"
        }
      ],
      "answer": "A",
      "explanation": "传指针过队列是省拷贝的高手招式，但**传指针本质上是移交这块内存的所有权**！上面的代码只分配了**唯一一份** `json_buf`，网络任务把指针扔进队列后，不等显示任务解析完，下一轮循环立刻又往同一个 `json_buf` 里覆盖写新数据，两边疯狂踩同一块内存（即便加上 `static` 移到 `.bss`，依然只有一份缓冲，照样覆盖，故 B 错）！正确做法是开一个 **N 槽静态内存池**（或 `free_q` + `ready_q` 双队列零拷贝循环）：生产者从空闲池拿一个空闲槽填数据 → 指针送进队列 → 消费者解析完后把槽归还空闲池！\n\n注意 **C 选项也是极高频笔试语法坑**：`xQueueSend` 的第二个参数是“指向待拷贝项的指针”，当队列元素本身是 `char *` 时，必须传 `&p`（把 `p` 里存的 4 字节地址拷进队列）！如果漏掉 `&` 直接传 `p`，队列会把 `json_buf` 的前 4 个字符（比如 `\"{\"te\"`）当成一个 4 字节指针拷进去，消费者一解引用立刻 HardFault！"
    },
    {
      "id": "v2-mcu-bpri-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "FreeRTOS",
        "BASEPRI",
        "中断优先级",
        "FromISR"
      ],
      "question": "在 STM32F407 + FreeRTOS 工程中，配置了 NVIC 分组 4（抢占优先级 `0~15`），且 `FreeRTOSConfig.h` 设定 `configLIBRARY_MAX_SYSCALL_INTERRUPT_PRIORITY = 5`。关于外设中断优先级的合法配置，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "优先级设为 `0 ~ 4` 的中断在 FreeRTOS 临界区内照样会被屏蔽关闭，无法响应超紧急硬件事件"
        },
        {
          "key": "B",
          "text": "优先级设为 `5 ~ 15` 的中断不允许使用任何 FreeRTOS API，否则会立刻触发 `configASSERT`"
        },
        {
          "key": "C",
          "text": "调用 `xSemaphoreGiveFromISR` 的 DMA 中断，其抢占优先级数值必须设为 `0 ~ 4`（逻辑优先级高于 5）"
        },
        {
          "key": "D",
          "text": "调用 `xSemaphoreGiveFromISR` 的 DMA 中断，其抢占优先级数值必须设为 `5 ~ 15`（逻辑优先级 ≤ 5）"
        }
      ],
      "answer": "D",
      "explanation": "这是 STM32 + FreeRTOS 移植和排错的**头号核心门槛**，一定把“数值大小”和“优先级高低”彻底刻进 DNA：\n- 设定 `MAX_SYSCALL = 5` 意味着：FreeRTOS 进临界区时把 `BASEPRI` 设为 `5 << 4`，**硬件只屏蔽优先级数值 ≥ 5（逻辑优先级 `5 ~ 15`）的中断**；\n- 因此，**凡是内部调用了 FreeRTOS `FromISR` API 的中断（如你释放二值信号量的 DMA1 中断、串口接收中断），优先级数值必须设在 `5 ~ 15` 之间**！只有归 FreeRTOS 管辖、能在临界区被屏蔽的中断，操作内核链表才不会跟正在跑临界区的任务撞车；\n- 反过来，**优先级数值 `0 ~ 4` 的中断完全不受 FreeRTOS 临界区屏蔽**，拥有真正的零抖动硬实时响应（适合电机 FOC、高频编码器捕获），但代价比铁律更硬：**`0 ~ 4` 级中断里严禁调用任何 FreeRTOS API**（否则直接踩烂内核就绪表或触发 `vPortValidateInterruptPriority` 断言死机）！"
    },
    {
      "id": "v2-mcu-bpri-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "FreeRTOS",
        "断言",
        "NVIC",
        "CubeMX",
        "排错"
      ],
      "question": "在 STM32CubeMX 里新加了一个外部中断回调，里面调用了 `xQueueSendFromISR()`，忘记改默认优先级（保持为 `0`），而 `configLIBRARY_MAX_SYSCALL_INTERRUPT_PRIORITY = 5`。上电一触发该中断，程序立刻卡死在 `port.c` 的 `configASSERT(ucCurrentPriority >= ucMaxSysCallPriority)` 里。修法是？",
      "options": [
        {
          "key": "A",
          "text": "直接删掉 `FreeRTOSConfig.h` 里的 `configASSERT` 宏定义，屏蔽掉该检查即可安全稳定运行"
        },
        {
          "key": "B",
          "text": "把中断里的 `xQueueSendFromISR()` 换成普通 `xQueueSend()` 就能绕过优先级限制"
        },
        {
          "key": "C",
          "text": "把 `configLIBRARY_MAX_SYSCALL_INTERRUPT_PRIORITY` 改成 `0`，让 `BASEPRI = 0` 屏蔽所有中断"
        },
        {
          "key": "D",
          "text": "把该外部中断的 NVIC 抢占优先级数值调大到 `5 ~ 15` 范围内（如设为 `6`），归入 FreeRTOS 管辖区"
        }
      ],
      "answer": "D",
      "explanation": "CubeMX 默认新建外设中断时优先级常是 `0`，新手几乎人人都踩过这个卡死在 `vPortValidateInterruptPriority` 的坑！修法很简单：把该中断优先级数值调到 `5 ~ 15` 之间即可。\n\n特别警惕 **C 选项是个超级致命的硬件隐藏陷阱**：在 Cortex-M 硬件手册里，往 `BASEPRI` 写入 `0` 的含义**不是屏蔽 0 级中断，而是“彻底关闭 BASEPRI 屏蔽功能（放行所有中断）”**！所以 `configLIBRARY_MAX_SYSCALL_INTERRUPT_PRIORITY` **绝不允许设为 0**！而 A 项删断言掩耳盗铃，放任 0 级中断并发修改内核链表，跑着跑着必现随机 HardFault。"
    },
    {
      "id": "v2-mcu-bpri-3",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "FreeRTOS",
        "PendSV",
        "SysTick",
        "最低优先级"
      ],
      "question": "FreeRTOS 要求将 `PendSV`（负责执行任务上下文切换）和 `SysTick` 的中断优先级设置为系统**最低**（在 STM32F407 分组 4 下即数值 `15`）。把 `PendSV` 放在最低优先级的根本设计目的是？",
      "options": [
        {
          "key": "A",
          "text": "确保上下文切换只在所有活跃的硬件外设 ISR 全部执行完毕之后才进行，绝不在中断嵌套中途切走任务"
        },
        {
          "key": "B",
          "text": "把 `PendSV` 设为最低优先级可以让任务切换完全不消耗任何栈空间，避免压栈保存 R4~R11"
        },
        {
          "key": "C",
          "text": "因为 Cortex-M4 硬件强制把 `PendSV` 的优先级寄存器焊死为 `15`，软件根本无法修改它"
        },
        {
          "key": "D",
          "text": "让 `PendSV` 的响应速度达到最高，保证任务切换可以立刻打断正在进行的 DMA 和串口接收中断"
        }
      ],
      "answer": "A",
      "explanation": "设想一个画面：串口中断正在执行，或者更高优先级的 DMA 中断嵌套在定时器中断里，此时触发了 `portYIELD_FROM_ISR()` 挂起 `PendSV`。因为 `PendSV` 优先级被放在最底层的 `15`，它绝不会打断任何正在跑的外设 ISR（否则会造成极高延迟甚至破坏中断嵌套语义！），而是耐心等所有硬件 ISR 逐一退出、即将返回普通线程态的最后一刻，才顺手通过尾链切入 `PendSV_Handler` 保存旧任务 `R4~R11`、切 `PSP`、恢复新任务上下文！这套设计是 ARM 专门为 RTOS 发明 `PendSV` 异常的灵魂所在。"
    },
    {
      "id": "v2-mcu-heap-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "FreeRTOS",
        "heap_4",
        "内存管理",
        "碎片合并"
      ],
      "question": "FreeRTOS 官方提供了 `heap_1` 到 `heap_5` 五种堆管理方案。在 STM32F407 项目中，最常作为默认首选的是哪一种？它最核心的特性是？",
      "options": [
        {
          "key": "A",
          "text": "`heap_4`：支持动态释放并能将物理相邻的空闲内存块自动合并，大幅抑制碎片且确定性较好"
        },
        {
          "key": "B",
          "text": "`heap_1`：支持动态申请和自由释放，且会自动整理合并碎片，适合长期运行产品"
        },
        {
          "key": "C",
          "text": "`heap_3`：绕过标准库完全自研无锁算法，可以在中断服务函数里直接调用 `pvPortMalloc`"
        },
        {
          "key": "D",
          "text": "`heap_2`：能够把多块不连续的物理 RAM（如主 SRAM 和外部 SRAM）拼成一个统一的逻辑堆"
        }
      ],
      "answer": "A",
      "explanation": "五兄弟一句话全分清，面试被问到秒答：\n- `heap_1`：只分不放（最简最安全，适合上电建好任务永不删除的军工/极简系统）；\n- `heap_2`：支持释放但**不合并相邻空闲块**（容易碎片化，现已基本被 `heap_4` 淘汰）；\n- `heap_3`：只是给标准库 `malloc/free` 套了一层挂起调度器的线程安全壳（非确定性，不可用于 ISR）；\n- **`heap_4`（实战最常用）**：首次适应算法 + **释放时自动合并物理相邻空闲块**，有效缓解碎片；\n- **`heap_5`**：在 `heap_4` 基础上支持把**多段不连续的 RAM**（例如 STM32F407 的 128KB 主 SRAM + 64KB CCM RAM，或者外扩 FSMC SRAM）联合拼成同一个大堆（D 错张冠李戴给了 `heap_2`）。"
    },
    {
      "id": "v2-mcu-heap-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "FreeRTOS",
        "栈溢出",
        "水位线",
        "调试"
      ],
      "question": "在你的 STM32F407 天气时钟中，为新拆分的独立传感器任务分配了 `512 words` 栈空间。为了在测试阶段量化评估 512 words 到底够不够用、离爆栈还差多少余量，最标准、低成本的 FreeRTOS 监测手段是？",
      "options": [
        {
          "key": "A",
          "text": "不断减小任务栈深直到程序随机 HardFault，再把最后一次崩溃时的大小加 4 字节作为发布值"
        },
        {
          "key": "B",
          "text": "用 `uxTaskGetStackHighWaterMark()` 查历史最小栈余量，并配栈溢出钩子方法 2"
        },
        {
          "key": "C",
          "text": "在任务里调用 `sizeof(pxCurrentTCB)` 即可实时获取该任务当前已使用的最大栈字节数"
        },
        {
          "key": "D",
          "text": "查看 Keil 编译生成的 `.map` 文件里的 `ZI-data` 大小，就能直接看到运行期每个任务的真实峰值栈深"
        }
      ],
      "answer": "B",
      "explanation": "FreeRTOS 创建任务时会把整块任务栈预先刷满固定魔数 **`0xA5`**。调用 `uxTaskGetStackHighWaterMark(taskHandle)` 时，内核从栈底往回扫描还有多少个连续的 `0xA5` 没被踩过，直接告诉你“跑到现在最深的那一刻，栈还剩多少个 words 没用”——这个值越小越危险，一般要求压力测试后仍留有 20%~30% 余量！同时开启 `configCHECK_FOR_STACK_OVERFLOW = 2`（方法 2 检查栈底最后 16 字节的 `0xA5` 哨兵是否被踩脏，比仅查切换瞬间 `SP` 是否越界的方法 1 灵敏得多），一旦踩线立刻进 `vApplicationStackOverflowHook` 打印罪魁祸首任务名。\n\nD 错在 `.map` 只能看到静态全局数组和总堆，看不到动态创建任务的运行期最深调用链；A 极不规范；C 错在 TCB 大小是固定常数。"
    },
    {
      "id": "v2-mcu-heap-3",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "FreeRTOS",
        "pvPortMalloc",
        "失败钩子",
        "健壮性"
      ],
      "question": "如果在 STM32F407 上创建第 5 个任务或大队列时，`configTOTAL_HEAP_SIZE` 配得太小导致内部 `pvPortMalloc` 分配失败，而调用者又忘了检查 `xTaskCreate()` 的返回值 `pdPASS`，最容易造成什么隐蔽现象？应如何尽早拦截？",
      "options": [
        {
          "key": "A",
          "text": "只要开启了 `heap_4`，即使 `configTOTAL_HEAP_SIZE` 耗尽也会自动向片外扩展无限内存"
        },
        {
          "key": "B",
          "text": "堆耗尽时内核会自动把新任务创建到内部 Flash 扇区里运行，仅导致响应略微变慢"
        },
        {
          "key": "C",
          "text": "创建失败句柄为 `NULL`，后续发消息必崩溃；须查返回值并开 `MallocFailedHook`"
        },
        {
          "key": "D",
          "text": "FreeRTOS 会自动压缩其他已存在任务的栈空间腾出内存，确保新任务必然创建成功"
        }
      ],
      "answer": "C",
      "explanation": "很多新手加完新任务后板子莫名其妙跑飞，查半天发现只是 `FreeRTOSConfig.h` 里的 `configTOTAL_HEAP_SIZE`（CubeMX 默认常只给 15KB！）不够用，最后一个队列创建失败返回了 `NULL`，紧接着中断或别的任务往 `NULL` 队列里 `xQueueSend` 就当场崩溃！工程防线两步走：① 任何 `xTaskCreate`/`xQueueCreate`/`xSemaphoreCreate*` 必检返回值；② 开发阶段把 `configUSE_MALLOC_FAILED_HOOK` 置 1 并实现 `vApplicationMallocFailedHook()`（打日志并原地停机），堆不够的一瞬间就能在调试器里当场抓现行，或者直接对关键核心任务改用静态创建 `xTaskCreateStatic`（编译期就确定 RAM 够不够）。"
    },
    {
      "id": "v2-mcu-tmr-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "FreeRTOS",
        "软件定时器",
        "Tmr Svc",
        "阻塞禁忌"
      ],
      "question": "在你的 FreeRTOS 智能天气时钟中，系统用了 5 个软件定时器，并且你在设计中明确做到“定时器回调只投递工作项，由工作队列异步执行 HTTP 请求和采集逻辑，避免定时器服务任务被阻塞”。为什么要严守这条原则？",
      "options": [
        {
          "key": "A",
          "text": "软件定时器回调实际上运行在硬件 `SysTick` 中断上下文中，一旦阻塞会立刻触发 HardFault"
        },
        {
          "key": "B",
          "text": "软件定时器守护任务优先级恒为 0，在回调里执行阻塞操作会把整个系统切进 Stop 低功耗模式"
        },
        {
          "key": "C",
          "text": "FreeRTOS 限制每个软件定时器回调的代码体积不能超过 32 字节，超过会编译报错"
        },
        {
          "key": "D",
          "text": "所有软件定时器都在单一守护任务 `Tmr Svc` 串行回调，任一阻塞会拖垮其余定时器"
        }
      ],
      "answer": "D",
      "explanation": "直接命中你简历里的核心架构亮点！很多同学以为每个软件定时器是独立线程，或者误以为回调跑在中断里（A 错——它跑在普通任务上下文 `prvTimerTask` / `Tmr Svc` 里，并不是 ISR！）。事实上全系统所有 5 个软件定时器都挤在**同一个 `Tmr Svc` 守护任务**里排队顺序回调。如果你在天气更新定时回调里直接发阻塞 HTTP 请求（耗时 5 秒），那么按键扫描、时钟走时、屏幕刷新等另外 4 个软件定时器全部被堵死在 `Tmr Svc` 队列里，5 秒内一个都触发不了！所以铁律是：**软件定时器回调绝不调阻塞 API（等待时间必须填 0），只做极短的标志置位或向工作队列非阻塞投递消息**。"
    },
    {
      "id": "v2-mcu-tmr-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "FreeRTOS",
        "任务通知",
        "二值信号量",
        "性能优化"
      ],
      "question": "在你的天气时钟里，SPI2+DMA1 刷屏完成中断只唤醒**唯一一个固定的显示任务**。FreeRTOS 官方文档建议这类“单接收者事件同步”可以用**直达任务通知（Direct to Task Notification）**替代二值信号量。它相比二值信号量的主要优势和唯一局限分别是？",
      "options": [
        {
          "key": "A",
          "text": "优势：自带优先级继承机制可以替代互斥量；局限：必须额外消耗 512 字节堆空间存放通知控制块"
        },
        {
          "key": "B",
          "text": "优势：可以一键同时广播唤醒多个阻塞等待的任务；局限：唤醒延迟比二值信号量多 1 个 SysTick 周期"
        },
        {
          "key": "C",
          "text": "优势：支持像消息队列一样缓存 100 条变长结构体；局限：只能在任务之间使用，不能从 DMA 中断里发送"
        },
        {
          "key": "D",
          "text": "优势：内嵌 TCB 免建对象、更快更省 RAM；局限：仅限一对一通知单个已知任务"
        }
      ],
      "answer": "D",
      "explanation": "FreeRTOS 从 V8.2 起在每个任务的 TCB 里直接内置了通知值（32 位整数）和通知状态（V10.4 起支持多索引数组）。因为不用绕道独立的信号量控制块链表，从 DMA 完成中断里调 `vTaskNotifyGiveFromISR(dispTaskHandle, &woken)` 直击目标任务 TCB，省掉几十字节堆内存还提速近一半！它的局限也很清晰：**只能一对一（点对点）通知指定任务句柄**，而且如果目标任务同时要等多个不相关事件源，或需要像队列那样缓存多条历史消息、或多个任务同时等一个事件广播（广播用事件组 `EventGroup`），就该用专门的队列/事件组。\n\nC 错在任务通知支持 `FromISR` 且不缓存多条结构体；A 错在它无优先级继承；B 错在它不能一键广播多个任务。"
    },
    {
      "id": "v2-mcu-tmr-3",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "FreeRTOS",
        "事件组",
        "多条件同步",
        "软件看门狗"
      ],
      "question": "在天气时钟系统里，你想实现“等 Wi-Fi 联网成功（bit0）、NTP 校时成功（bit1）、AHT20 首读成功（bit2）三个条件**全部满足**后，才切入主界面显示”（或者做多任务看门狗心跳汇合）。哪种 FreeRTOS 原语最契合这种多事件“与/或”组合等待？",
      "options": [
        {
          "key": "A",
          "text": "互斥量（Mutex，带优先级继承的资源保护锁）"
        },
        {
          "key": "B",
          "text": "二值信号量（Binary Semaphore，单次事件释放）"
        },
        {
          "key": "C",
          "text": "单字节消息队列（Queue，长度为 1 的数据缓冲）"
        },
        {
          "key": "D",
          "text": "事件标志组（Event Group，支持多比特逻辑与等待）"
        }
      ],
      "answer": "D",
      "explanation": "二值信号量一次只能等 1 个事件；如果用 3 个二值信号量依次 `Take`，不仅逻辑繁琐还容易因为到达顺序不同处理麻烦；而**事件标志组（Event Group）**把多达 24 个（32 位平台）独立事件压缩进一个位图，一条 `xEventGroupWaitBits(eg, BIT0|BIT1|BIT2, pdTRUE, pdTRUE, timeout)` 就能优雅地阻塞等待“全部满足（逻辑与）”或“任意一个满足（逻辑或）”，并且支持**一次性唤醒多个等待同一组比特的任务**（广播能力）！唯一的注意点是：由于事件组唤醒多个任务耗时不确定，从中断里调 `xEventGroupSetBitsFromISR()` 实际上是把操作发给 `Tmr Svc` 守护任务延迟执行的，不是直接在 ISR 里改位图。"
    },
    {
      "id": "v2-mcu-arch-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "RingBuffer",
        "DMA",
        "空闲中断",
        "UART",
        "零丢包"
      ],
      "question": "在 STM32 接收 ESP32 返回的不定长 HTTP/JSON 响应或 Bootloader 变长升级帧时，公认最稳健的高速零丢包软件架构是？",
      "options": [
        {
          "key": "A",
          "text": "每收到 1 个字节就触发一次 `RXNE` 中断，并在中断服务函数里直接完成整包 CRC32 校验与 Flash 扇区擦写"
        },
        {
          "key": "B",
          "text": "循环 DMA + IDLE 空闲/半满/全满中断，ISR 快速写 RingBuffer 并唤醒解析任务"
        },
        {
          "key": "C",
          "text": "在主循环里死等轮询 `USART->SR` 的 `RXNE` 位，每读一字节就立刻做一次 JSON 字符匹配"
        },
        {
          "key": "D",
          "text": "先关闭串口接收中断，等定时器每 100ms 醒来再连续读取 `USART->DR` 寄存器 256 次"
        }
      ],
      "answer": "B",
      "explanation": "把外设硬件和软件架构合二为一：**UART 循环 DMA + IDLE 空闲中断 + HT/TC 中断 + RingBuffer + 任务通知/信号量**！原因层层相扣：① DMA 代替 CPU 自动搬运每个字节，彻底消除 115200/921600bps 下每字节进一次中断的高频打断开销；② 一帧数据发完总线上静默 1 个字节时间就会触发 **IDLE 空闲中断**，通过 `DMA_BUF_SIZE - __HAL_DMA_GET_COUNTER(hdma)` 精准算出本次新收了多少字节（搭配 HT/TC 防止超长报文冲爆单次 DMA 缓冲）；③ ISR 里只做极快的 RingBuffer 写入和唤醒任务，把耗时的 JSON 解析、CRC 校验全放到普通任务上下文处理，既不丢字节又不拖垮系统实时性。"
    },
    {
      "id": "v2-mcu-arch-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "传感器排错",
        "异常降级",
        "AHT20",
        "可靠性"
      ],
      "question": "在你的 STM32F103 裸机环境监测系统中，面对 AHT20 上电偶发读取失败以及长期运行中的总线瞬时干扰，你设计了“状态位校验 + 初始化重试 + 保留上次有效值并标记数据过期 + 连续失败三次触发告警”机制。相比“读失败直接把温湿度清零上报”或“死循环卡死等待成功”，这套降级设计的核心工程意义是？",
      "options": [
        {
          "key": "A",
          "text": "连续失败三次才告警是为了跳过芯片上电时的看门狗喂狗流程，降低系统整体功耗"
        },
        {
          "key": "B",
          "text": "标记数据过期后 STM32 硬件会自动修复断线的 I2C 上拉电阻，无需人工介入维护"
        },
        {
          "key": "C",
          "text": "保留上次有效值可以让传感器的物理测量精度自动提升 10 倍，彻底省去硬件校准步骤"
        },
        {
          "key": "D",
          "text": "既防偶发干扰报 0℃ 误警、防死等卡死主循环，又能靠连续失败阈值暴露真故障"
        }
      ],
      "answer": "D",
      "explanation": "这正是你在简历里极具面试含金量的“产品级可靠性思维”！工业和消费类传感器现场干扰不可避免：如果读错一次直接赋 `0` 上报，恒温控制器可能瞬间误判结冰狂开加热器；如果写成 `while (aht20_read() != 0);` 死等，传感器一旦虚焊整台机器直接变砖！**有限次重试 + 短暂保留有效值（带 stale 过期标记，绝不永久隐瞒）+ 连续 N 次失败升级告警**，把“瞬时抖动容错”与“永久故障可观测”平衡得恰到好处，面试被问项目难点时把这四层排查和降级策略讲出来非常加分。"
    },
    {
      "id": "v2-mcu-arch-3",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "UI状态机",
        "页面可见性",
        "竞态",
        "ST7789"
      ],
      "question": "在你的天气时钟三页 UI 交互里，后台传感器任务每 3 秒产生新的温湿度数据并推送给显示任务。如果不做“页面可见性校验”，当用户刚按键从“传感器页”切到“天气预报页”的瞬间，最容易出现什么界面 Bug？",
      "options": [
        {
          "key": "A",
          "text": "ST7789 屏幕会自动检测画面内容冲突并主动拉低复位引脚重启 STM32"
        },
        {
          "key": "B",
          "text": "按键切页后后台传感器任务会被 FreeRTOS 自动销毁，再切回传感器页时永远无数据"
        },
        {
          "key": "C",
          "text": "不校验页面可见性会导致 SPI2 硬件自动切换成 I2C 模式，烧毁 LCD 屏幕背光"
        },
        {
          "key": "D",
          "text": "延迟到达的温湿度刷新仍直写屏幕坐标，把当前“天气页”局部覆写花屏（数据污染）"
        }
      ],
      "answer": "D",
      "explanation": "同样呼应你简历里的真实工程细节！多任务异步解耦后，传感器数据更新和用户按键切页是**异步并发**的：用户刚把当前页状态切到 `PAGE_WEATHER` 并刷好了天气界面，消息队列里恰好滞留着一条 50ms 前投递的“局部刷新温湿度数字”事件。如果显示任务不先核对 `if (cur_page == PAGE_SENSOR)` 就直接往 `(x, y)` 坐标局部刷 ST7789 GRAM，就会把温湿度数字硬生生印在天气图标脸上！增加**页面可见性校验 + 所有屏幕绘制严格收口到唯一显示任务（Single Writer）**，既根治跨页数据污染，又省去了多任务抢 SPI2 总线的锁竞争。"
    },
    {
      "id": "v2-mcu-stk-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "SysTick",
        "FreeRTOS",
        "HAL_Delay",
        "时基冲突"
      ],
      "question": "在 STM32CubeMX 勾选 FreeRTOS 后，工具会强烈警告“不要让 HAL 库继续使用 SysTick 作为 Timebase Source，请改选 `TIM6`/`TIM7` 等基本定时器”。最根本的工程原因是？",
      "options": [
        {
          "key": "A",
          "text": "FreeRTOS 须置 SysTick 为最低级 15，若高优先级 ISR 调 HAL 超时会死锁，须换 TIMx"
        },
        {
          "key": "B",
          "text": "STM32F407 的 SysTick 在开启 FreeRTOS 调度器后会被硬件永久关闭，无法再产生任何周期中断"
        },
        {
          "key": "C",
          "text": "SysTick 是 8 位计数器最大只能计时 255 微秒，根本无法满足 HAL 库 1 毫秒的延时精度要求"
        },
        {
          "key": "D",
          "text": "HAL 库和 FreeRTOS 共享同一个 SysTick 中断向量会导致链接器报重定义错且绝对无法通过软件共存"
        }
      ],
      "answer": "A",
      "explanation": "FreeRTOS 强行把 `SysTick` 和 `PendSV` 放在最低优先级（数值 15），防止节拍中断打断实时外设 ISR。但 STM32 HAL 库的大量外设驱动（如 `HAL_I2C_Master_Transmit`、`HAL_FLASH_Program`）内部带超时轮询 `HAL_GetTick()`——如果在某个优先级高于 15 的中断回调（或挂起调度器/进临界区期间）调了依赖 `uwTick` 的函数，而 `uwTick` 又靠最低优先级的 SysTick 递增，SysTick 抢占不进来，`HAL_GetTick()` 永远不变，当场死锁！把 HAL 时基挪给独立的 `TIM6`/`TIM7`（且优先级配高于普通外设中断），FreeRTOS 独占 SysTick，两者彻底互不干扰。\n\nC 错在 SysTick 是 24 位递减计数器；D 错在即使共用也可以在钩子里手调 `HAL_IncTick()`，真正致命的是优先级死锁冲突。"
    },
    {
      "id": "v2-mcu-stk-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "SysTick",
        "24位递减",
        "微秒延时",
        "代码推演"
      ],
      "question": "Cortex-M 内核自带的 `SysTick` 是一个 **24 位向下递减**计数器（从 `LOAD` 递减到 `0` 后重载）。假设系统时钟 `168 MHz` 且 SysTick 不分频（直接用 `HCLK = 168 MHz`），单次无溢出能计量的最长延时大约是多少毫秒？",
      "options": [
        {
          "key": "A",
          "text": "约 `1000` 毫秒（硬件固定上限 1 秒）"
        },
        {
          "key": "B",
          "text": "约 `99.8` 毫秒（按 24 位上限 `2^24` 计算）"
        },
        {
          "key": "C",
          "text": "约 `0.39` 毫秒（受限于 16 位上限 65535）"
        },
        {
          "key": "D",
          "text": "约 `25.5` 秒（按 32 位上限 `2^32` 计算）"
        }
      ],
      "answer": "B",
      "explanation": "24 位无符号最大值是 `2^24 - 1 = 16,777,215`（`0xFFFFFF`）。在 `168 MHz` 下每拍 `1 / 168 μs`，最大单次装载时间就是 `16,777,216 / 168,000,000 ≈ 0.09986 s ≈ 99.8 ms`！写裸机微秒延时 `delay_us()` 时若不注意这个上限，一次性传 `delay_ms(500)` 直接算 `500 * 168000 = 84,000,000`，早已远远超过 24 位 `LOAD` 寄存器上限被高位截断，延时瞬间彻底失准！因此长延时必须按毫秒循环累加，或直接读取 `SysTick->VAL` 配合 1ms 滴答做无阻塞计时。"
    },
    {
      "id": "v2-mcu-exti-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "EXTI",
        "外部中断",
        "引脚复用",
        "硬件约束"
      ],
      "question": "硬件画板时把两个独立按键分别接到了 STM32 的 **`PA0`** 和 **`PB0`** 引脚，希望同时给这两个按键都配置成 EXTI 外部上升沿/下降沿中断独立响应。软件配置时发现两者无法同时生效，根因是？",
      "options": [
        {
          "key": "A",
          "text": "同号引脚（`PA0/PB0/PC0...`）共享唯一一条 `EXTI0` 线，同一时刻只能选通其一"
        },
        {
          "key": "B",
          "text": "STM32 只有 `GPIOA` 端口支持外部中断，其他端口 `GPIOB/GPIOC` 只能用于普通数字输出"
        },
        {
          "key": "C",
          "text": "`PA0` 是专用的芯片唤醒脚 `WKUP`，硬件禁止将 `PA0` 配置为普通 EXTI 下降沿中断"
        },
        {
          "key": "D",
          "text": "同组端口号相同不影响 EXTI，冲突只是因为 `PA0` 和 `PB0` 共享了同一个 NVIC 优先级分组"
        }
      ],
      "answer": "A",
      "explanation": "这是和硬件同事评审原理图（Schematic Review）时嵌软工程师必须能一眼挑出来的经典硬伤！STM32 的外部中断线 `EXTI0 ~ EXTI15` 按**引脚编号**而不是按端口分配：`PA0/PB0/PC0/.../PI0` 全部接到 `SYSCFG_EXTICR1` 多路选择器的输入端，最后只出**唯一一根 `EXTI0`**！所以 `PA0` 和 `PB0` 绝不可能同时使用 EXTI 外部中断，必须让硬件改接到不同引脚号（比如 `PA0` 和 `PB1`）！此外还需记住：`EXTI5~9` 共享同一个 `EXTI9_5_IRQHandler`、`EXTI10~15` 共享 `EXTI15_10_IRQHandler`，进 ISR 后必须读 `EXTI->PR` 区分具体是哪根线触发的。"
    },
    {
      "id": "v2-mcu-exti-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "EXTI",
        "按键消抖",
        "状态机",
        "定时器"
      ],
      "question": "在按键交互设计中（如你天气时钟的三页切换），对比“在 EXTI 中断里直接 `HAL_Delay(20)` 消抖”与“定时器周期扫描（或 EXTI 仅启动 20ms 定时校验状态机）”，前者最致命的弊端是？",
      "options": [
        {
          "key": "A",
          "text": "EXTI 外部中断只支持检测高电平持续时间，无法响应机械按键按下瞬间的下降沿"
        },
        {
          "key": "B",
          "text": "在 EXTI 里死等 20ms 会阻塞低级中断、易因 SysTick 优先级死锁且在抖动时反复重入"
        },
        {
          "key": "C",
          "text": "在 EXTI 里做消抖会把按键引脚的内部上拉电阻烧毁，缩短机械微动开关的寿命"
        },
        {
          "key": "D",
          "text": "`HAL_Delay(20)` 延时精度不够 20ms，无法滤除机械按键高达 2 秒的抖动毛刺"
        }
      ],
      "answer": "B",
      "explanation": "机械按键按下/弹起瞬间触点弹跳产生 5~15ms 的密集毛刺脉冲。如果在 EXTI ISR 里调 `HAL_Delay(20)`：① 若 EXTI 优先级 ≥ SysTick，当场永久死锁；② 即使没死锁，让 CPU 干晾 20ms 在 ISR 里，所有低优先级中断和 FreeRTOS 任务全部卡死 20ms（足够串口溢出丢光一帧数据！）。工业级标准做法正是你简历里写的：**定时器 10~50ms 周期轮询 + 状态机消抖**（无 EXTI 抖动风暴，天然抗干扰），或者低功耗场景下“EXTI 仅作为唤醒触发器 → 关 EXTI → 起 20ms 软件定时器复核电平 → 确认有效再投递按键事件”。"
    },
    {
      "id": "v2-mcu-dac-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "DAC",
        "输出缓冲",
        "驱动能力",
        "模拟外设"
      ],
      "question": "STM32 内置 12 位 DAC 通道提供了一个可选的“输出缓冲器（Output Buffer）”开关。关于开启与关闭输出缓冲器的权衡，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "开启缓冲器后 DAC 输出的是高频 PWM 方波，必须外部再焊 RC 低通滤波器才能变直流"
        },
        {
          "key": "B",
          "text": "开启缓冲器可以把 DAC 分辨率从 12 位自动倍增为 24 位，同时消除量化阶梯噪声"
        },
        {
          "key": "C",
          "text": "关闭缓冲器后 DAC 输出电流能力可达 100mA，可直接驱动直流电机而无需功率三极管"
        },
        {
          "key": "D",
          "text": "开缓冲降阻抗增带载，但无法满幅输出（近 0V 与 VREF+ 首尾各留约 0.2V 死区）"
        }
      ],
      "answer": "D",
      "explanation": "STM32 DAC 内部输出缓冲其实就是一颗集成在片内的运放电压跟随器：不接缓冲时，R-2R 电阻网络本身输出阻抗高达几 kΩ~十几 kΩ，外部稍微接个小负载电阻电压就被拉塌了；开启内部缓冲器后输出阻抗大幅下降、带载能力增强，但片内集成运放不是理想满幅（Rail-to-Rail）输出，数据手册标明使能缓冲时最低只能输出约 `0.2V`、最高约 `VDDA - 0.2V`！如果你的应用必须精准输出 `0.00V`（比如精确关断某模拟控制级），就得关闭内部缓冲，外部改接一颗真正的 Rail-to-Rail 运放。"
    },
    {
      "id": "v2-mcu-dac-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "DAC",
        "DMA",
        "定时器触发",
        "波形发生"
      ],
      "question": "需要用 STM32 的 DAC 持续输出一个平滑且频率精确的 `1 kHz` 正弦波（每周期 64 个采样点），要求 CPU 占用率接近 0%。最标准的硬件协同方案是？",
      "options": [
        {
          "key": "A",
          "text": "把 I2C 总线时钟配成 64 kHz 直接短接到 DAC 引脚，利用硬件自动生成正弦波"
        },
        {
          "key": "B",
          "text": "在 `main()` 的 `while (1)` 里循环实时调用 `sin()` 算完直接写 `DAC->DHR12R1` 并加空循环延时"
        },
        {
          "key": "C",
          "text": "开启 64 kHz 定时器中断，在每次 ISR 中现场用双精度 `double sin()` 算出一个点写入 DAC"
        },
        {
          "key": "D",
          "text": "预建 64 点正弦表，用 `TIM6` 以 `64 kHz` TRGO 触发 DAC，循环 DMA 自动搬运"
        }
      ],
      "answer": "D",
      "explanation": "这就是 STM32 外设硬件自治（Hardware Autonomy）的绝佳示范：**TIM TRGO → 硬件触发 DAC → DAC 自动发 DMA 请求 → 循环 DMA 从静态正弦查找表搬下一个点**！配置启动之后，整条流水线 100% 由硬件闭环自动运转，CPU 占用率严格 **0%**，既没有任何中断抖动，又不用在运行期算耗时的 `sin()`，腾出全部算力跑你的 FreeRTOS 业务！算准频率：`1 kHz × 64 点/周期 = 64 kHz` 触发率。"
    },
    {
      "id": "v2-mcu-rtc-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "RTC",
        "BKP备份寄存器",
        "Bootloader",
        "VBAT"
      ],
      "question": "在你的天气时钟 Bootloader 项目中，用了“BKP 备份寄存器、按键、固件完整标志”三重条件判断是否进入升级模式。当 APP 收到上位机“请求升级”命令后，向 RTC/BKP 备份寄存器写入一个魔数（如 `0x55AA1234`）再调用 `NVIC_SystemReset()` 软复位，Bootloader 就能读到这个魔数进升级。选用 BKP 备份寄存器而非普通 SRAM 全局变量的根本原因是？",
      "options": [
        {
          "key": "A",
          "text": "普通 SRAM 只能在 APP 中读写、Bootloader 硬件上无权访问 SRAM，所以跨区通信必须走 BKP"
        },
        {
          "key": "B",
          "text": "普通 SRAM 在软复位后会被启动文件清空 `.bss`/重搬 `.data` 覆盖，而备份域寄存器不受系统软复位清除且有 VBAT 掉电保持"
        },
        {
          "key": "C",
          "text": "BKP 备份寄存器容量高达 64KB，可以直接把整个新固件先存进 BKP 寄存器再搬去 Flash"
        },
        {
          "key": "D",
          "text": "STM32 软复位 `NVIC_SystemReset()` 会立刻物理擦除整个 512KB Flash，只有 BKP 寄存器不会被擦除"
        }
      ],
      "answer": "B",
      "explanation": "完美印证你简历里 Bootloader 升级触发的精巧设计！为什么不能靠普通全局变量 `g_need_ota = 1` 跨软复位传信？因为 `NVIC_SystemReset()` 后 Bootloader 重新走 `Reset_Handler → __main`，启动代码会把 `.bss` 全清零、把 `.data` 用 Flash 初始值重刷一遍，你写进去的 `1` 瞬间就被洗白了（除非特意在链接脚本里划一小段 `NOINIT` 保留区）！而 **RTC 备份寄存器（`RTC->BKPxR`）** 属于独立的备份电源域（Backup Domain），**系统复位、看门狗复位甚至主电源断电（有 VBAT 纽扣电池时）都不会清零它**，且不需要像写 Flash 那样擦扇区折损寿命，非常适合 APP 通知 Bootloader 进升级模式！（记得写之前要先开 `PWR` 时钟并置位 `PWR->CR.DBP` 解锁备份域写保护，Bootloader 读完确认后立刻清零防无限进升级！）"
    },
    {
      "id": "v2-mcu-rtc-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "RTC",
        "LSE",
        "32.768kHz",
        "时钟精度"
      ],
      "question": "为什么绝大多数单片机的 RTC 实时时钟都专门选用 **`32.768 kHz`** 的外部无源晶振（LSE），而不是随手选一个 `30 kHz` 或 `100 kHz` 的晶振？",
      "options": [
        {
          "key": "A",
          "text": "因为 ARM Cortex-M 内核的 `SysTick` 只能接受 `32.768 kHz` 作为时钟输入"
        },
        {
          "key": "B",
          "text": "因为 `32.768 kHz` 是超声波共振频率，可以顺便驱赶电路板周围的灰尘与水汽"
        },
        {
          "key": "C",
          "text": "因为 `32768` 是 16 位无符号整型最大值，超出该频率会导致硬件分频器溢出烧毁"
        },
        {
          "key": "D",
          "text": "`32768 = 2^15`，经 15 级二进制分频即可无误差精准得 `1 Hz` 秒脉冲且功耗极低"
        }
      ],
      "answer": "D",
      "explanation": "`2^15 = 32768`！用最省面积、最省电的 15 级二进制异步分频计数器，不带任何小数截断误差就能精准分出 `1.000000 Hz` 秒脉冲！同时频率够低让晶体在电池供电（VBAT）下仅耗不到 1 微安电流，又恰好高于人耳听觉上限（20 kHz）不会发出烦人的啸叫。这也是为什么你的天气时钟即便断网，有 LSE 的 RTC 依然能保持每天仅 1~2 秒以内的极小走时误差（若改用内部 RC 的 LSI 当 RTC 时钟，一天就能偏几十分钟！）。"
    },
    {
      "id": "v2-mcu-rst-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "复位源",
        "RCC_CSR",
        "稳定性测试",
        "排错"
      ],
      "question": "在你的 STM32F103 72 小时稳定性测试或现场产品排错中，发现设备半夜偶发重启了一次。上电初始化时想通过程序精准判断上次重启到底是“掉电/欠压复位（POR/BOR）”、“看门狗咬死（IWDG）”、“软件复位（SFT）”还是“外部按了复位键（PIN）”，应该读取哪个寄存器？且读完必须做什么？",
      "options": [
        {
          "key": "A",
          "text": "读取 `SCB->VTOR` 的低 4 位即可分辨复位源，硬件在读完后会自动把标志清零"
        },
        {
          "key": "B",
          "text": "读取 `GPIOA->IDR` 上电瞬间电平即可判断是否为看门狗复位，无需操作 RCC 寄存器"
        },
        {
          "key": "C",
          "text": "读 `RCC->CSR` 各复位标志位，记录后必须置 `RMVF` 清除防下次误判"
        },
        {
          "key": "D",
          "text": "复位发生后芯片内所有寄存器全部回到出厂默认值，无法通过软件区分上次复位的原因"
        }
      ],
      "answer": "C",
      "explanation": "非常实用的现场故障黑匣子技巧！STM32 的 `RCC->CSR` 专门保存了上一次的复位原因标志位，它们在复位后**不会被自动清零**，而是持续累积锁存！如果不手动写 `RCC->CSR |= RCC_CSR_RMVF;`（即 `__HAL_RCC_CLEAR_RESET_FLAGS()`）清掉旧标志，那么第一次上电置位的 `PORRSTF` 会一直留着，哪怕之后发生了看门狗复位，你也会看到 `PORRSTF` 和 `IWDGRSTF` 同时为 1 造成误判！每次开机第一时间读 `RCC->CSR` 打进串口日志并立刻 `RMVF` 清零，现场查重启原因事半功倍。"
    },
    {
      "id": "v2-mcu-rst-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "BOR",
        "欠压复位",
        "电源跌落",
        "稳定性"
      ],
      "question": "当电池电量快耗尽、或者 ESP32 Wi-Fi 射频发射瞬间拉出几百毫安峰值电流导致 3.3V 电源瞬间跌落到 2.1V 时，如果芯片开启了 **BOR（欠压复位，Brown-Out Reset）** 阈值为 2.4V，硬件会如何保护系统？",
      "options": [
        {
          "key": "A",
          "text": "仅拉高一个报警 GPIO 引脚通知软件，绝不会复位 CPU 也不会干预 Flash 写操作"
        },
        {
          "key": "B",
          "text": "硬件自动启动片内升压电荷泵把 2.1V 强行拉回 3.3V，保证 ESP32 射频继续满功率发射"
        },
        {
          "key": "C",
          "text": "电压低于 2.4V 时硬按复位防 CPU/Flash 跑飞乱写，等电压稳过阈值再重启"
        },
        {
          "key": "D",
          "text": "自动把主频降到 1MHz 并把全部 SRAM 数据压缩存入 Flash，等待外部充电器接入"
        }
      ],
      "answer": "C",
      "explanation": "芯片在供电低于最低工作电压但还没彻底掉到 0V 的“灰色地带”最危险：此时 SRAM 和逻辑门已经不可靠，CPU 可能读出错误指令胡乱跳进 Flash 擦写函数，把好端端的固件或参数区全写烂！开启高于最低工作电压的 BOR 阈值后，只要电源一跌破红线，硬件直接按死复位信号停掉一切动作，等供电恢复平稳再干脆利落重头启动，是防止电源波动变砖的最后一道硬件保险。"
    },
    {
      "id": "v2-mcu-bbd-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "位带操作",
        "Bit-Band",
        "原子操作",
        "Cortex-M"
      ],
      "question": "Cortex-M3/M4（如 STM32F103/F407）硬件支持“位带操作（Bit-Band）”，把 1MB 的 SRAM/外设位带区里的每一个比特映射到 32MB 别名区里的一个 32 位字。它的最核心硬件价值是？",
      "options": [
        {
          "key": "A",
          "text": "在 Cortex-M0/M0+ 和 Cortex-M7 全系列芯片上都是强制标配的硬件功能"
        },
        {
          "key": "B",
          "text": "可以把 STM32 原本 128KB 的 SRAM 物理容量免费扩容 32 倍变成 4MB 使用"
        },
        {
          "key": "C",
          "text": "写别名区 32 位字即可由硬件原子改单比特，省去软件读-改-写与关中断"
        },
        {
          "key": "D",
          "text": "专门用于加速浮点数乘法运算，让无 FPU 的 Cortex-M3 达到硬件 FPU 的速度"
        }
      ],
      "answer": "C",
      "explanation": "普通操作单个全局标志位 `flags |= (1U << 3)` 必须经过 `LDR → ORR → STR` 三步，会被中断打断；而通过位带别名地址写一条单指令 `*(volatile uint32_t *)alias_addr = 1;`，总线接口硬件会自动锁定总线完成原子的单比特置位/清零（这就是正点原子经典宏 `PAout(5) = 1` 的底层魔法！）。注意 **A 选项是高频架构对比坑**：位带操作只在 **Cortex-M3 和 Cortex-M4** 上提供，**Cortex-M0/M0+ 和带 Cache 的 Cortex-M7 均已取消位带机制**（移植代码到 H7/G0 时绝不能用位带宏，改用外设 `BSRR` 或 `LDREX/STREX`！）。"
    },
    {
      "id": "v2-mcu-bbd-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "位带操作",
        "地址映射",
        "计算推演"
      ],
      "question": "Cortex-M4 的 SRAM 位带区起始于 `0x20000000`，对应别名区起始于 `0x22000000`，映射公式为 `AliasAddr = 0x22000000 + ((Addr - 0x20000000) × 32) + (BitNum × 4)`。那么地址 `0x20000001` 的第 `2` 位（bit2）对应的别名地址是？",
      "options": [
        {
          "key": "A",
          "text": "`0x2200000A`"
        },
        {
          "key": "B",
          "text": "`0x22000024`"
        },
        {
          "key": "C",
          "text": "`0x22000028`"
        },
        {
          "key": "D",
          "text": "`0x22000048`"
        }
      ],
      "answer": "C",
      "explanation": "记住公式背后的直观几何意义根本不用死背：位带区里**每 1 个字节有 8 个比特**，每个比特展开成别名区里**1 个 32 位字（4 字节）**，所以原地址每加 1 字节，别名区就要跨过 `8 × 4 = 32` 字节（`0x20`）；字节内每进 1 个 bit，别名区跨过 `4` 字节！代入本题：`Addr - 0x20000000 = 1` → 偏移 `1 × 32 = 32 = 0x20`；`BitNum = 2` → 偏移 `2 × 4 = 8 = 0x08`；合计 `0x22000000 + 0x20 + 0x08 = 0x22000028`！"
    },
    {
      "id": "v2-mcu-crt-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "临界区",
        "PRIMASK",
        "BASEPRI",
        "Cortex-M"
      ],
      "question": "在 Cortex-M4 上实现临界区保护时，对比使用 `PRIMASK`（`__disable_irq()`）与使用 `BASEPRI`（FreeRTOS `taskENTER_CRITICAL()` 底层机制），下列区分最准确的是？",
      "options": [
        {
          "key": "A",
          "text": "Cortex-M0 和 Cortex-M4 都完整支持 `BASEPRI` 寄存器，因此 FreeRTOS 在两个核上都用 `BASEPRI` 关中断"
        },
        {
          "key": "B",
          "text": "`PRIMASK` 屏蔽除 NMI/HardFault 外全部中断；`BASEPRI=N` 仅屏蔽数值 `≥ N` 的中断"
        },
        {
          "key": "C",
          "text": "`BASEPRI` 不仅屏蔽中断还会挂起 DMA 控制器搬运，而 `PRIMASK` 允许 DMA 继续工作"
        },
        {
          "key": "D",
          "text": "`PRIMASK=1` 会连带关闭 HardFault 和 NMI；`BASEPRI` 只能在特权级中断内部修改，任务态不可用"
        }
      ],
      "answer": "B",
      "explanation": "`PRIMASK` 是一刀切大闸（关掉所有可屏蔽中断，只留 NMI、Reset、HardFault），如果系统里既有 FreeRTOS 业务又有微秒级硬实时电机控制中断，FreeRTOS 进一次临界区就把电机中断全堵住会造成严重控制抖动；而 `BASEPRI` 是**按优先级划线精准屏蔽**，只挡住 `≥ N` 的“RTOS 管辖区中断”，放行 `0 ~ N-1` 的超高实时中断零抖动响应！顺便抓住 **A 选项的架构细节**：**Cortex-M0/M0+ 没有 `BASEPRI` 寄存器**，所以 FreeRTOS 在 M0 上只能退回用 `PRIMASK` 做临界区，在 M3/M4/M7 上才用 `BASEPRI`。"
    },
    {
      "id": "v2-mcu-crt-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "临界区",
        "嵌套保护",
        "PRIMASK",
        "代码排错"
      ],
      "question": "在裸机工程里，函数 `foo()` 关闭了中断并调用了工具函数 `bar()`，两者都粗暴地写成如下形式：\n```c\nvoid bar(void) { __disable_irq(); /* 短操作 */ __enable_irq(); }\nvoid foo(void) {\n    __disable_irq();\n    bar();\n    /* 关键非原子操作 B —— 此时中断已经被意外打开了！ */\n    __enable_irq();\n}\n```\n解决这种临界区嵌套提前开中断漏洞的标准写法是？",
      "options": [
        {
          "key": "A",
          "text": "在 `foo()` 中调用两次 `__disable_irq();` 就能把硬件内部中断嵌套计数器加到 2"
        },
        {
          "key": "B",
          "text": "把 `bar()` 改成 `static inline` 函数后，编译器会自动合并成对的开关中断语句"
        },
        {
          "key": "C",
          "text": "进临界区前保存原 `PRIMASK` 值再关中断，退出时按保存值 `__set_PRIMASK` 还原"
        },
        {
          "key": "D",
          "text": "在 `bar()` 末尾不写 `__enable_irq()`，统一交给 `main()` 主循环每 10ms 定时开一次全局中断"
        }
      ],
      "answer": "C",
      "explanation": "硬件 `PRIMASK` 寄存器只有 **1 个比特**，它**没有嵌套计数器**（A 错）！所以不管前面关了多少次中断，只要内层 `bar()` 无脑调一次 `__enable_irq()`，全局中断当场就被彻底打开，外层 `foo()` 后半段关键操作瞬间裸奔暴露在中断竞态之下！工业级裸机临界区宏永远采用**“保存现场 → 关中断 → 恢复现场”**三步走（或者像 FreeRTOS `taskENTER_CRITICAL` 那样在软件里维护 `uxCriticalNesting` 嵌套计数，减到 0 才真正解锁 `BASEPRI`）：外层进入时 `pm == 0`，退出时恢复成 `0` 开中断；内层进入时读到 `pm == 1`（本来就关着），退出时原样写回 `1` 保持关闭，完美支持任意层嵌套！"
    },
    {
      "id": "v2-mcu-msp-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "MSP",
        "PSP",
        "FreeRTOS",
        "Cortex-M",
        "双栈指针"
      ],
      "question": "Cortex-M 内核硬件内置了两个栈指针 **MSP（主栈指针）** 和 **PSP（进程栈指针）**。在运行 FreeRTOS 的 STM32F407 上，关于 MSP 与 PSP 的分工，完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "FreeRTOS 在任务切换时通过修改 `MSP` 来切换任务栈，完全不使用 `PSP` 寄存器"
        },
        {
          "key": "B",
          "text": "普通 FreeRTOS 任务全部共用 MSP，而每个外设中断服务函数各自使用不同的 PSP"
        },
        {
          "key": "C",
          "text": "MSP 和 PSP 在任何时刻都可以由 C 语言同时当作两个独立寄存器并行读写，无需切换 `SP`"
        },
        {
          "key": "D",
          "text": "异常/中断（Handler 模式）恒用 MSP；各 FreeRTOS 任务用独立 PSP 指向各自任务栈"
        }
      ],
      "answer": "D",
      "explanation": "为什么 ARM 专门给 Cortex-M 设计双栈指针？试想如果中断和任务共用栈：系统开 10 个任务，每个任务的栈都得额外多留几百字节给可能嵌套 4 层的 ISR 压栈，内存白白浪费 10 倍！有了 **MSP + PSP 分离**：所有中断/异常（Handler 模式）硬件强制统一切去用唯一一块共享的主栈 **MSP**（就是启动文件 `startup.s` 里配的 `Stack_Size`），而所有 FreeRTOS 任务各自拥有独立的 **PSP** 栈空间，互不干扰！进中断时硬件自动压栈到任务 PSP 并切 `SP=MSP`；`PendSV` 切任务只需把当前 PSP 存进旧 TCB、把新 TCB 的栈顶加载进 PSP，再执行 `BX LR`（`EXC_RETURN = 0xFFFFFFFD`），硬件自动切回 PSP 并弹出新任务上下文，极其丝滑！"
    },
    {
      "id": "v2-mcu-msp-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "EXC_RETURN",
        "MSP",
        "PSP",
        "HardFault",
        "异常栈帧"
      ],
      "question": "在写 HardFault 诊断钩子（或用 pyOCD/Keil 查崩溃现场）时，为什么不能盲目直接去读 `MSP` 里的异常栈帧，而必须先检查进入 `HardFault_Handler` 瞬间 `LR`（即 `EXC_RETURN`）的 **bit2**？",
      "options": [
        {
          "key": "A",
          "text": "因为 `HardFault_Handler` 入口硬件会自动把 `MSP` 清零，所以永远只能去读 `PSP`"
        },
        {
          "key": "B",
          "text": "`EXC_RETURN` 的 bit2 表示崩溃是否由 DMA 引起，为 1 时必须去读 DMA 的 `NDTR` 寄存器代替栈帧"
        },
        {
          "key": "C",
          "text": "`EXC_RETURN` 的 bit2 指示芯片当前是否连接了 SWD 调试器，未连接调试器时栈帧会压进 Flash"
        },
        {
          "key": "D",
          "text": "`EXC_RETURN` 的 bit2 指示案发前用 MSP(0) 还是 PSP(1)，任务崩溃栈帧压在 PSP 上"
        }
      ],
      "answer": "D",
      "explanation": "把你简历里“Cortex-M 异常模型与 HardFault 定位（异常栈帧、反汇编）”做到骨髓里！在裸机程序里一直用 MSP，崩溃现场压在 MSP 上；但在 **FreeRTOS** 里，用户任务跑在 Thread 模式用的是 **PSP**，一旦某个任务踩空指针触发 HardFault，硬件把案发现场（`R0-R3, R12, LR, PC, xPSR`）压进了那个**肇事任务的 PSP 栈**，然后才切到 MSP 去执行 `HardFault_Handler`！此时 `LR` 里装的特殊返回码 `EXC_RETURN` 的 **bit2** 精准记录了案发时的栈指针：`0` 表示案发在 MSP（`0xFFFFFFF1/0xFFFFFFF9`），`1` 表示案发在 PSP（`0xFFFFFFFD`）。经典的 HardFault 汇编桩开头永远是：\n```asm\nTST LR, #4       ; 检测 EXC_RETURN bit2\nITE EQ\nMRSEQ R0, MSP    ; bit2==0 取 MSP\nMRSNE R0, PSP    ; bit2==1 取 PSP\nB hardfault_c_handler\n```\n拿到正确的 `R0` 指针后，`R0[6]` 就是肇事指令地址 `PC`、`R0[5]` 是调用者 `LR`，反汇编一查立刻抓获真凶！"
    },
    {
      "id": "v2-mcu-ld-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "链接脚本",
        "分散加载",
        "Bootloader",
        "Keil"
      ],
      "question": "在你的 STM32F407（512KB Flash：`0x08000000 ~ 0x0807FFFF`）Bootloader + APP 双工程里，64KB 留给 Bootloader、448KB 留给 APP。配置 APP 工程的 Keil Target（或 GCC `.ld` 链接脚本）时，IROM1 的起始地址与大小应精准设置为？",
      "options": [
        {
          "key": "A",
          "text": "Start = `0x20010000`，Size = `0x70000`（448KB）"
        },
        {
          "key": "B",
          "text": "Start = `0x08010000`，Size = `0x70000`（448KB）"
        },
        {
          "key": "C",
          "text": "Start = `0x08006400`，Size = `0x44800`（448KB）"
        },
        {
          "key": "D",
          "text": "Start = `0x08010000`，Size = `0x80000`（512KB）"
        }
      ],
      "answer": "B",
      "explanation": "动手算一下十六进制绝不出错：`64 KB = 64 × 1024 = 65536 = 0x10000`，所以 APP 起始地址就是 `0x08000000 + 0x10000 = 0x08010000`；剩余 `448 KB = 448 × 1024 = 458752 = 0x70000`（验算：`0x10000 + 0x70000 = 0x80000 = 512 KB`，丝毫不差！）。\n\nC 把十进制 64KB/448KB 直接错当成十六进制数写了；D 忘了扣除前 64KB，链接器若把 APP 编超 448KB 不会报错反而直接越出片内 512KB Flash 尾界；A 把 Flash 基址 `0x08000000` 写成了 SRAM 基址 `0x20000000`。"
    },
    {
      "id": "v2-mcu-ld-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "链接脚本",
        "map文件",
        "VMA",
        "LMA"
      ],
      "question": "读 GCC 链接脚本 `.ld` 或 Keil `.sct` 文件时，常看到 `.data` 段同时指定了 **LMA（加载地址，在 Flash）** 和 **VMA（运行地址，在 SRAM）**。关于 LMA 与 VMA 的意义，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "只有开启虚拟内存 MMU 的 Linux 芯片才区分 LMA 和 VMA，无 MMU 的 STM32 两者永远强制相等"
        },
        {
          "key": "B",
          "text": "`.bss` 段既有 Flash 里的 LMA 也有 SRAM 里的 VMA，因为全零初值必须完整烧进 Flash 镜像"
        },
        {
          "key": "C",
          "text": "LMA 供 DMA 外设读取使用，VMA 供 CPU 内部只读使用，两者都必须位于同一块 Flash 区域内"
        },
        {
          "key": "D",
          "text": "LMA 是 `.data` 在 Flash 的烧录地址，VMA 是运行期 SRAM 地址，上电由启动代码搬运"
        }
      ],
      "answer": "D",
      "explanation": "理解 **LMA（Load Memory Address）** 和 **VMA（Virtual/Execution Memory Address）**，你就真正看懂了 `.ld` 和 `.sct` 的本质！代码里的每条指令引用 `.data` 全局变量地址时，链接器填的都是它在 SRAM 里的 **VMA**（如 `0x20000000`）；但烧录 `.bin` 时东西只能烧进 Flash，所以 `.data` 的初始字节紧跟在 `.text/.rodata` 后面放进 Flash 的 **LMA**（如 `0x0801A200`）。芯片一上电，启动代码按链接脚本导出的符号 `_sidata`（LMA）、`_sdata`（VMA 起点）、`_edata`（VMA 终点）跑一遍 `memcpy`，把初值从 Flash 搬到 SRAM！同理，如果想把某个擦 Flash 期间必须跑的 ISR 放进 SRAM 执行（`ramfunc`），也是把它的 LMA 设在 Flash、VMA 设在 SRAM，开机搬过去即可！"
    },
    {
      "id": "v2-mcu-ota-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "OTA",
        "Bootloader",
        "CRC校验",
        "超时重传"
      ],
      "question": "在你的 Bootloader 串口升级协议（逐包 ACK + 超时重传 + 整包 CRC 校验）中，既然每一小包数据都有单包校验和逐包 ACK，为什么在全部数据包收完烧写进 Flash 后，还必须再做一次**整包固件 CRC 校验**才允许置位“固件完整标志”？",
      "options": [
        {
          "key": "A",
          "text": "整包 CRC 可以自动修复 Flash 中已经写错的任意多比特数据，省去重新升级的步骤"
        },
        {
          "key": "B",
          "text": "防止串口包序错乱/漏包/重复写、Flash 编程位翻转或未写满整份固件导致残缺镜像被误判有效，端到端兜底完整性"
        },
        {
          "key": "C",
          "text": "因为串口单包校验只能检验偶数下标的字节，奇数下标的字节必须留到最后做整包 CRC"
        },
        {
          "key": "D",
          "text": "因为 STM32 硬件规定写完内部 Flash 后必须把所有字节完整读回一遍，否则 Flash 门锁不会重新上锁"
        }
      ],
      "answer": "B",
      "explanation": "单包 ACK 只保证了“通信链路传来的这一小包没出错”，却兜不住端到端的系统级异常：比如上位机发包序列漏了一包、写 Flash 瞬间供电毛刺导致个别比特没编程成功（从 Flash 读回校验才能抓出真写坏！）、或者升级包本身被截断。在写完最后一个字节后，Bootloader **直接从 APP Flash 地址 `0x08010000` 按实际总长度重新读出一整遍算 CRC32**，与升级头里声明的期望 CRC32 严格比对，通过才落盘“完整标志”——这是工业 OTA 升级的黄金端到端验收闭环！\n\nA 错在 CRC 是检错码不是纠错码，校验不过只能报失败重升，绝不能自动修复多比特错误。"
    },
    {
      "id": "v2-mcu-ota-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "OTA",
        "双区AB升级",
        "单区升级",
        "防变砖"
      ],
      "question": "对比单区 Bootloader 升级（你的 64KB Boot + 448KB APP，升级时原地擦除旧 APP）与双区 A/B 升级（把 APP 区平分为 Bank A 和 Bank B 两个等大槽位），关于两种方案的权衡，评价最中肯的是？",
      "options": [
        {
          "key": "A",
          "text": "单区方案只要升级中途断电就必然永久变砖无法恢复，只有 A/B 双区方案才能做到断电不变砖"
        },
        {
          "key": "B",
          "text": "单区 Flash 利用率最高但失败停在 Boot；A/B 双区支持无感回滚旧 APP 但单槽容量砍半"
        },
        {
          "key": "C",
          "text": "A/B 双区升级不需要任何 Bootloader 代码，靠 STM32 硬件自动解析网络 JSON 完成固件切换"
        },
        {
          "key": "D",
          "text": "单区方案只支持串口升级，A/B 双区方案只支持无线 Wi-Fi 升级，两者传输通道互斥"
        }
      ],
      "answer": "B",
      "explanation": "把你做的单区 64KB+448KB 升级和工业远程 OTA 常用的 A/B 双区方案放在面试维度对比，立刻显出系统级思考深度：你的天气时钟固件已达 **375KB**，片内总 Flash 才 512KB，显然放不下两份 375KB（750KB），所以采用**单区 Bootloader + 完整标志**是硬件资源约束下的最优解——断电不会变砖（依然能进 64KB Bootloader 重升，故 A 错），唯一局限是老 APP 已被擦掉，断电后必须有串口/Wi-Fi 重升才能恢复业务；而如果以后换带外置 SPI Flash 或 1MB Flash 的板子做无人值守远程 OTA，就可以上 **A/B 双区（或外置 Flash 暂存区）**，新固件启动后若看门狗连续重启 3 次未自检确认，Bootloader 自动回滚到完好的旧版本继续工作！"
    },
    {
      "id": "v2-mcu-hf-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "HardFault",
        "异常栈帧",
        "Cortex-M",
        "pyOCD"
      ],
      "question": "当 Cortex-M4 触发 HardFault 异常的瞬间，CPU 硬件会自动把 8 个核心寄存器按固定顺序压入案发栈帧（从低地址 `[SP+0]` 到高地址 `[SP+28]`）。其中最关键的“案发触发指令地址 `PC`”和“函数返回地址 `LR`”分别位于栈帧的哪个位置？",
      "options": [
        {
          "key": "A",
          "text": "硬件不自动保存任何寄存器，必须在 `HardFault_Handler` 第一行手写汇编 `PUSH` 才能拿到案发时的 `PC`"
        },
        {
          "key": "B",
          "text": "硬件自动压栈的是 `R4~R11`，`PC` 和 `LR` 不会被压栈而是保存在 `CFSR` 故障状态寄存器中"
        },
        {
          "key": "C",
          "text": "压栈顺序固定为 `PC, LR, xPSR, R0, R1, R2, R3, R12`，故 `PC` 在最顶端的 `[SP+0]` 处"
        },
        {
          "key": "D",
          "text": "固定按 `R0-R3, R12, LR, PC, xPSR` 压栈，`LR` 在 `[SP+20]`、`PC` 在 `[SP+24]`"
        }
      ],
      "answer": "D",
      "explanation": "这就是你用 pyOCD 抓 HardFault 异常栈帧定位到具体哪一行 B/汇编代码的核心口诀！Cortex-M 硬件压栈顺序万年不变（低地址 → 高地址）：\n`[0] R0` · `[1] R1` · `[2] R2` · `[3] R3` · `[4] R12` · **`[5] LR` (`+0x14`)** · **`[6] PC` (`+0x18`)** · `[7] xPSR` (`+0x1C`)。\n\n在 pyOCD/GDB/Keil 里停在 `HardFault_Handler` 后，根据 `EXC_RETURN` bit2 选出正确的 `MSP` 或 `PSP`，直接 `x/8wx $sp`，一眼读出第 7 个字就是死机时的 `PC` 地址，去 `.dis`/`.lst` 反汇编文件里一搜，瞬间精准锁定罪魁指令！注意如果是**异步总线错（Imprecise BusFault）**，压栈的 `PC` 可能比真实肇事写指令往后偏 1~2 条，需要临时往 `SCB->ACTLR` 置位 `DISDEFWBUF` 关写缓冲把错误变成精确错再抓。"
    },
    {
      "id": "v2-mcu-hf-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "HardFault",
        "CFSR",
        "HFSR",
        "BFAR",
        "调试定位"
      ],
      "question": "在 pyOCD 调试一次 STM32F407 HardFault 时，读到 `HFSR = 0x40000000`（`FORCED=1`），`CFSR = 0x00008200`（其中 BusFault 字节的 `PRECISERR=1` 且 `BFARVALID=1`），同时读到 `BFAR = 0x20050000`。这份故障寄存器快照直接指向的结论是？",
      "options": [
        {
          "key": "A",
          "text": "发生了未定义指令异常（`UNDEFINSTR`），说明 Flash 里的代码段在 `0x20050000` 处被擦坏"
        },
        {
          "key": "B",
          "text": "发生了除零运算异常（`DIVBYZERO`），导致指令流水线崩溃，`BFAR` 存放的是被除数的值"
        },
        {
          "key": "C",
          "text": "精确总线错升级为 HardFault，肇事指令非法访问了超 F407 主 SRAM 尾界的 `0x20050000`"
        },
        {
          "key": "D",
          "text": "`HFSR.FORCED=1` 表示是外部调试器 pyOCD 强行注入了断点，并非软件本身存在 Bug"
        }
      ],
      "answer": "C",
      "explanation": "拆解 Cortex-M 故障诊断三剑客寄存器，面试直接封神：\n- **`HFSR`（HardFault Status Register）**：bit30 `FORCED = 1` 表示这次 HardFault 不是直接产生的，而是由 MemManage / BusFault / UsageFault **升级（Escalated）**上来的，让你立刻去查 `CFSR`；\n- **`CFSR`（Configurable Fault Status Register）**：低 8 位是 MemManage(`MMFSR`)、中 8 位是 **BusFault(`BFSR`)**、高 16 位是 UsageFault(`UFSR`)！`0x00008200` 落在中 8 位 `BFSR = 0x82`：bit1 **`PRECISERR = 1`**（精确数据总线错误，栈帧 `PC` 100% 精准指着肇事指令！）+ bit7 **`BFARVALID = 1`**（说明 `BFAR` 寄存器里记录的正是肇事访存地址！）；\n- **`BFAR = 0x20050000`**：STM32F407 主 SRAM 只有 `0x20000000 ~ 0x2001FFFF`（128KB），`0x20050000` 明显越界到保留空洞区了（大概率是指针越界、数组下标算飞或解引用了垃圾指针）！"
    },
    {
      "id": "v2-mcu-cach-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "D-Cache",
        "Cortex-M7",
        "DMA",
        "Cache Line",
        "对齐"
      ],
      "question": "在 Cortex-M7（如 STM32H7，D-Cache 行宽 32 字节）上，为 SPI DMA 接收定义了一个未做 32 字节对齐的缓冲 `uint8_t rx_buf[16]`，紧挨在它后面放着一个普通标志变量 `uint32_t g_flag`。DMA 收完数据后，CPU 调用 `SCB_InvalidateDCache_by_Addr(rx_buf, 16)`，结果发现紧挨着的 `g_flag` 刚刚被主程序改写的新值竟然凭空消失退回旧值了！根因是？",
      "options": [
        {
          "key": "A",
          "text": "`SCB_InvalidateDCache_by_Addr` 存在硬件 Bug，每次调用都会把目标地址后面的 4 字节强制清零"
        },
        {
          "key": "B",
          "text": "DMA 硬件每次最少搬运 32 字节，所以 16 字节的 `rx_buf` 被 DMA 直接写溢出踩烂了后面的 `g_flag`"
        },
        {
          "key": "C",
          "text": "Invalidate 按整条 32B 缓存行作废，与 `rx_buf` 同行的 `g_flag` 脏数据一并被丢弃"
        },
        {
          "key": "D",
          "text": "因为 `g_flag` 没有加 `const` 修饰，执行 Cache 操作时会把非 `const` 变量一并回滚到 `.data` 初值"
        }
      ],
      "answer": "C",
      "explanation": "这是 STM32H7/Linux DMA 驱动面试的“大杀器”级深坑——**伪共享 / Cache Line 污染**！CPU 的 Cache 维护指令绝不是按 1 字节操作的，而是严格按 **Cache Line（Cortex-M7 为 32 字节，Cortex-A 常为 64 字节）** 整行操作！当 `rx_buf[16]` 和 `g_flag` 落在同一条 32 字节缓存行里时，主程序刚把 `g_flag = 1` 写进 Write-Back D-Cache（还没来得及回写 SRAM），此时你对这条 32B 缓存行执行 `Invalidate`，硬件把整条 32B 缓存行里的脏标记一刀作废——`g_flag = 1` 跟着 `rx_buf` 的旧数据一起灰飞烟灭了！\n\n铁律：**所有参与 Cache Clean/Invalidate 的 DMA 缓冲区，起始地址和总长度都必须严格按 Cache Line 大小（32B）对齐填充**（`__attribute__((aligned(32))) uint8_t rx_buf[32];`），彻底独占整条缓存行不与任何其他变量同床！"
    },
    {
      "id": "v2-mcu-cach-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "D-Cache",
        "Clean",
        "Invalidate",
        "DMA方向"
      ],
      "question": "在开启 Write-Back D-Cache 的 Cortex-M7 或 Linux ARM SoC 上，进行双向 SPI+DMA 传输（CPU 准备 `tx_buf` 发给 DMA 发送；DMA 收到数据写进 `rx_buf` 给 CPU 读取）。关于 `Cache Clean` 与 `Cache Invalidate` 的正确配对与时机，完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "发送前对 `tx_buf` 执行 **Invalidate**；接收完对 `rx_buf` 执行 **Clean**"
        },
        {
          "key": "B",
          "text": "只要把 `tx_buf` 和 `rx_buf` 都加上 `volatile` 修饰，硬件就会自动替你完成 Clean 和 Invalidate"
        },
        {
          "key": "C",
          "text": "发送前对 `tx_buf` 做 **Clean** 刷回 SRAM；接收后读 `rx_buf` 前做 **Invalidate** 作废旧缓存"
        },
        {
          "key": "D",
          "text": "发送和接收都只需要在启动 DMA 之前执行一次 **Clean**，DMA 完成后无需任何 Cache 维护"
        }
      ],
      "answer": "C",
      "explanation": "把 C 模块里学过的 `volatile + DMA + D-Cache` 彻底闭环成双向完整口诀：\n- **CPU → 外设（TX 发送）**：新数据在 CPU 的 D-Cache 里，SRAM 里还是旧的 → 启动 DMA 前必须 **Clean**，把 D-Cache 的新数据刷回 SRAM，DMA 才能发出正确字节；\n- **外设 → CPU（RX 接收）**：DMA 把新数据直接写进了 SRAM，D-Cache 里还留着旧副本 → DMA 收完后 CPU 读之前必须 **Invalidate**，作废 D-Cache 强迫 CPU 去 SRAM 拿真数据！（严谨工程在启动 RX DMA 前也先 Clean/Invalidate 一次防中途脏行被动驱逐覆写正在接收的缓冲。）"
    },
    {
      "id": "v2-mcu-tkl-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "FreeRTOS",
        "Tickless",
        "低功耗",
        "SysTick"
      ],
      "question": "在电池供电的 STM32 + FreeRTOS 传感节点上，如果直接用默认的 1ms SysTick，即使系统 99% 时间都在空闲任务里调 `__WFI()` 睡 Sleep，芯片每 1ms 也会被 SysTick 叫醒一次，功耗始终降不下来。开启 FreeRTOS **Tickless Idle（无滴答空闲模式）** 是如何解决这个矛盾的？",
      "options": [
        {
          "key": "A",
          "text": "算距下个任务唤醒的 Tick，停 1ms SysTick 改低功耗定时长睡，醒后一次性补偿计数"
        },
        {
          "key": "B",
          "text": "永久彻底删除 SysTick 定时器并关闭所有 `vTaskDelay()` 延时功能，只允许靠外部按键中断驱动任务"
        },
        {
          "key": "C",
          "text": "把系统主频动态降到 1 Hz 运行，从而让 1ms 的 SysTick 自动变慢为 1000 秒触发一次"
        },
        {
          "key": "D",
          "text": "在空闲任务里反复调用 `vTaskSuspendAll()` 强制冻结所有硬件外设时钟，同时保持 1ms SysTick 不停"
        }
      ],
      "answer": "A",
      "explanation": "Tickless Idle 的设计思路极其漂亮：假设当前所有任务都在睡觉，最近的一个任务（比如 3 秒采集一次 AHT20）还要等 3000 个 Tick 才醒。传统模式会傻傻地每秒被 SysTick 吵醒 1000 次、每次醒来发现“没人要跑”又接着睡，白白浪费唤醒能量；开启 `configUSE_TICKLESS_IDLE` 后，内核在空闲任务里算出“未来 3000ms 全员无事”，立刻**停掉 1ms SysTick**，给低功耗定时器（如 LPTIM 或 RTC WakeUp）定个 3000ms 的闹钟，然后安心让 MCU 一觉沉睡进 Stop 模式！等到 3000ms 到点（或中途被按键 EXTI 提前叫醒），根据实际睡了多久，调用 `vTaskStepTick()` 一次性把系统节拍计数器往前补齐，上层业务代码完全无感！"
    },
    {
      "id": "v2-mcu-tkl-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "FreeRTOS",
        "Tickless",
        "Stop模式",
        "时钟恢复"
      ],
      "question": "若要在 FreeRTOS Tickless 模式下让 STM32F407 进入更省电的 **Stop 模式**（而非默认只进 Sleep 模式），在重写 `vPortSuppressTicksAndSleep()` 钩子时必须特别处理哪两件事？",
      "options": [
        {
          "key": "A",
          "text": "把所有 FreeRTOS 任务栈全部搬进内部 Flash 保存，因为 Stop 模式会彻底清空全部片内 SRAM"
        },
        {
          "key": "B",
          "text": "改用 Stop 下仍工作的 RTC/LPTIM 替代会停摆的 SysTick 来定时唤醒，且唤醒退出 Stop 后立刻恢复 HSE+PLL 时钟树"
        },
        {
          "key": "C",
          "text": "必须关闭所有 EXTI 外部中断，因为 Tickless 模式下只允许由软件定时器唤醒 MCU"
        },
        {
          "key": "D",
          "text": "只需把 `configUSE_TICKLESS_IDLE` 设为 `1`，FreeRTOS 默认端口代码就会自动进入 Stop 并重配所有外设 PLL"
        }
      ],
      "answer": "B",
      "explanation": "把前面学过的 Stop 模式知识直接联动到 FreeRTOS：默认 `configUSE_TICKLESS_IDLE = 1` 只会用 SysTick 定时并进 **Sleep 模式**（因为一进 Stop 模式，主时钟一停 SysTick 自己也停转了，永远叫不醒！）。想在 Tickless 下进 Stop 模式，必须把 `configUSE_TICKLESS_IDLE` 设为 `2` 自定义 `vPortSuppressTicksAndSleep()`：① 改用由 LSE/LSI 驱动、Stop 下依然走时的 **RTC WakeUp 定时器**（或低功耗芯片的 LPTIM）定时；② 醒来第一时间重配 HSE+PLL 时钟，再按 RTC 实际走过的时间补齐 `xTickCount`！\n\nA 错在 Stop 模式保留 SRAM（Standby 才丢 SRAM）；C 错在外部按键 EXTI 恰恰是合法提前唤醒源；D 错在默认 `=1` 只进 Sleep 不进 Stop。"
    },
    {
      "id": "v2-mcu-rmw-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "外设寄存器",
        "rc_w0",
        "清中断标志",
        "读改写陷阱"
      ],
      "question": "翻看 STM32F407 参考手册发现定时器状态寄存器 `TIM2->SR` 的各个中断标志位属性标为 **`rc_w0`（读、写 0 清除，写 1 无效）**。当 `UIF`（bit0）置位进入更新中断，此时 `CC1IF`（bit1）恰巧在同一时刻也置位了。对比下面两种清 `UIF` 的写法，为什么 HAL 库强制采用写法二而禁用写法一？\n```c\n// 写法一：TIM2->SR &= ~TIM_SR_UIF;\n// 写法二：TIM2->SR =  ~TIM_SR_UIF;\n```",
      "options": [
        {
          "key": "A",
          "text": "两种写法在硬件上效果完全一致，HAL 库用写法二仅仅是为了少敲一个 `&` 字符"
        },
        {
          "key": "B",
          "text": "写法一因为使用了按位取反 `~` 无法通过 C 语言编译，必须去掉 `&` 才能编译"
        },
        {
          "key": "C",
          "text": "写法二会把 `TIM2->SR` 里除了 `UIF` 之外的所有标志位全部强制置为 1，从而立刻触发所有通道的中断"
        },
        {
          "key": "D",
          "text": "写法一读改写可能把刚置位的 `CC1IF` 误写 0 清掉；写法二对其他位写 1 无效，精准原子"
        }
      ],
      "answer": "D",
      "explanation": "这是看懂芯片参考手册寄存器访问属性（`rw` / `rc_w0` / `rc_w1` / `w`）的殿堂级真题！`TIMx->SR` 是 **`rc_w0`（写 0 清零，写 1 硬件完全忽略！）**。\n- 看写法一 `TIM2->SR &= ~TIM_SR_UIF`：CPU 先读 `SR`（假设此时 `UIF=1, CC1IF=0`，读到 `0x0001`）→ 恰在此时通道 1 捕获事件到来，硬件把 `CC1IF` 置为 `1` → CPU 接着把 `0x0001 & 0xFFFE = 0x0000` 写回 `SR`——**对 `CC1IF` 写了个 `0`，把刚刚来的捕获中断标志神不知鬼不觉给吞了！**\n- 看写法二 `TIM2->SR = ~TIM_SR_UIF`（即写入 `0xFFFFFFFE`）：只有 `UIF` 是 `0`（精准清掉），其他所有位全是 `1`（对 `rc_w0` 寄存器写 1 毫无副作用，绝不会误置位也绝不会误清除 `CC1IF`！），且单条 `STR` 指令原子完成！同理，对 `EXTI->PR` 这种 **`rc_w1`（写 1 清零，写 0 无效）** 寄存器，标准写法是直接 `EXTI->PR = EXTI_PR_PR0;` 而绝不用 `|=`！"
    },
    {
      "id": "v2-mcu-rmw-2",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "EXTI",
        "rc_w1",
        "清中断标志",
        "外设寄存器"
      ],
      "question": "STM32 的外部中断挂起寄存器 `EXTI->PR` 的属性为 **`rc_w1`（写 1 清除标志，写 0 无效）**。要精准清除 `EXTI0`（bit0）的挂起标志而不误伤同时到达的 `EXTI1`（bit1），下列写法唯一安全原子的是？",
      "options": [
        {
          "key": "A",
          "text": "`EXTI->PR &= ~(1U << 0);`"
        },
        {
          "key": "B",
          "text": "`EXTI->PR = ~(1U << 0);`"
        },
        {
          "key": "C",
          "text": "`EXTI->PR = (1U << 0);`"
        },
        {
          "key": "D",
          "text": "`EXTI->PR |= (1U << 0);`"
        }
      ],
      "answer": "C",
      "explanation": "趁热打铁把 `rc_w1`（Write-1-to-Clear）一并吃透！对于写 1 清零、写 0 无效的 `EXTI->PR`：\n- **C 正确**：`EXTI->PR = (1U << 0);` 只往 bit0 写 `1` 精准清掉 `EXTI0`，其余 31 位全写 `0`（完全无效，绝不误伤 `EXTI1`）；\n- **D 巨坑（极高诱导！）**：写 `EXTI->PR |= (1U << 0);` 会先把当前 `EXTI->PR` 读出来——如果此时 `EXTI1` 刚好也是 `1`，读到 `0b11`，或完再写回 `0b11`，**等于顺手往 bit1 也写了个 `1`，把没处理的 `EXTI1` 给误清掉了！**\n- **A 错**：往 bit0 写 `0` 根本清不掉，反而把其他原本是 `1` 的全写回 `1` 清掉了！\n- **B 错**：往除 bit0 外的所有位全写 `1`，把其他中断全清光了唯独留着 bit0 没清！"
    },
    {
      "id": "v2-mcu-crc-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "CRC",
        "Bootloader",
        "Python上位机",
        "校验"
      ],
      "question": "你在 STM32F407 Bootloader 中想开启片内硬件 CRC 外设校验 Python 上位机（用标准 `zlib.crc32()` 计算）发来的 375KB 固件，结果发现同一份数据两者算出来的 CRC32 完全对不上。最常见的原因是？",
      "options": [
        {
          "key": "A",
          "text": "F407 硬件固定 MPEG-2（大端 32 位、无位反转、无终异或），与 `zlib.crc32` 参数不同"
        },
        {
          "key": "B",
          "text": "只要两者都用了多项式 `0x04C11DB7`，无论初值、字节序还是反转设置如何，算出的 CRC32 必然完全相同"
        },
        {
          "key": "C",
          "text": "STM32 硬件 CRC 外设在每次计算完 4 字节后会自动把初值清零为 `0x00000000`"
        },
        {
          "key": "D",
          "text": "Python 的 `zlib.crc32()` 是 16 位校验算法，而 STM32 硬件是 32 位，两者永远无法互通"
        }
      ],
      "answer": "A",
      "explanation": "每个做过 STM32 Bootloader 配 Python 上位机的同学都踩过这个经典联调坑！虽然 STM32F4 硬件 CRC 和标准 IEEE 802.3（`zlib.crc32`）用的都是同一个多项式 `0x04C11DB7`、初值也都是 `0xFFFFFFFF`，但决定 CRC 结果的还有 3 个核心参数：**输入数据位宽/字节序、输入输出是否按位反转（RefIn/RefOut）、结果是否异或 `0xFFFFFFFF`（XorOut）**！STM32F4 的硬件 CRC 不支持配置位反转（F0/F3/H7 才加了 `REV_IN/REV_OUT` 可配位）也不做最终异或，所以要么上位机按 STM32 硬件规则（CRC-32/MPEG-2）算，要么板端写一个十几行的查表法软件 `crc32` 严格对齐 `zlib.crc32`！"
    },
    {
      "id": "v2-mcu-fmc-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "FSMC",
        "8080并口",
        "LCD",
        "地址映射"
      ],
      "question": "用 STM32F407 的 FSMC 外扩总线驱动一块 16 位 8080 并口 TFT-LCD 时，硬件常把 FSMC 的一根地址线（如 `FSMC_A16`）接到屏幕的 `RS/DC`（命令/数据选择）引脚。软件随后只需往地址 `0x6C000000` 写命令、往 `0x6C020000` 写像素数据即可。这种巧妙设计的底层原理是？",
      "options": [
        {
          "key": "A",
          "text": "通过 FSMC 写 LCD 时必须先由软件手动翻转 `RS/DC` 引脚再延时 1ms，地址线 `A16` 只用于提供时钟信号"
        },
        {
          "key": "B",
          "text": "地址 `0x6C020000` 实际位于片内 Flash 尾部，CPU 写该地址会触发 SPI2 自动把数据转成串行发给屏幕"
        },
        {
          "key": "C",
          "text": "FSMC 硬件内部集成了专门的 ST7789/ILI9341 图形 GPU，写入地址 `0x6C020000` 会自动绘制中文和抗锯齿曲线"
        },
        {
          "key": "D",
          "text": "把并口 LCD 映射为片外 SRAM，`A16=0` 自动拉低 DC 发命令，`A16=1`（偏移 `0x20000`）发数据"
        }
      ],
      "answer": "D",
      "explanation": "这就是嵌入式硬件-软件协同的教科书级艺术！8080 并口 LCD 的读写时序（CS/RD/WR/16位数据线）和异步 SRAM 几乎一模一样，唯一多的那根 `DC/RS` 引脚用来区分发的是命令（0）还是数据（1）。把 `FSMC_A16` 接到 `DC` 后，向结构体 `LCD->REG`（地址 `A16=0`）赋值，FSMC 自动拉低 `DC` 并打出 16 位写时序；向 `LCD->RAM`（地址 `A16=1`）赋值，FSMC 自动拉高 `DC` 连续爆刷像素！而且注意 16 位外部存储器模式下，内部 HADDR 字节地址向右移 1 位对应外部地址线（`HADDR[25:1] → FSMC_A[24:0]`），所以 `FSMC_A16` 对应的是 `HADDR` 的 **bit17（`1 << 17 = 0x20000`）**，不是 `0x10000`！"
    },
    {
      "id": "v2-mcu-vref-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "VREFINT",
        "ADC校准",
        "电池供电",
        "传感器精度"
      ],
      "question": "一块锂电池直接给 STM32 供电（无稳压 LDO，`VDDA` 随电量从 3.3V 逐渐跌落到 2.7V）。如果软件仍按死值 `3.3V` 去套公式 `V = N × 3.3 / 4096` 换算外部传感器电压，读数会越用越偏高。利用 STM32 内部基准源 **`VREFINT`**（约 1.21V，不受 `VDDA` 跌落影响）反推真实 `VDDA` 的正确思路是？",
      "options": [
        {
          "key": "A",
          "text": "当 `VDDA` 跌落时 `N_ref` 读数会同步变小，因此把 `N_ref` 直接当成电池电压即可，无需任何换算"
        },
        {
          "key": "B",
          "text": "直接把 `VREFINT` 引脚在芯片内部短接到 `VDDA`，就能把跌落的电池电压自动升压回 3.3V"
        },
        {
          "key": "C",
          "text": "`VREFINT` 仅用于给内部温度传感器供电，STM32 的 ADC 无法采集到 `VREFINT` 通道的数值"
        },
        {
          "key": "D",
          "text": "采内部 `VREFINT` 得 `N_ref`，结合校准值 `CAL` 算 `VDDA=3.3×CAL/N_ref`"
        }
      ],
      "answer": "D",
      "explanation": "非常巧妙的反向标定原理：随着电池电压 `VDDA`（即 ADC 参考尺子总长）往下跌，但内部带隙基准电压 `VREFINT`（约 1.21V）纹丝不动，所以用变短的尺子去量不变的 `1.21V`，ADC 采到的 `N_ref` 反而会**变大**！ST 出厂时在精确 `3.3V`（部分型号 `3.0V`）下已经帮你测好了每颗芯片独一无二的校准码值 `VREFINT_CAL` 固化在只读 System Memory 地址里。运行期一测 `N_ref`，按比例一除 `VDDA_real = 3.3 × VREFINT_CAL / N_ref`，哪怕电池从 3.3V 掉到 2.7V，你也能把真实 `VDDA` 算得毫厘不差，进而让所有外部模拟传感器读数保持精准！"
    },
    {
      "id": "v2-mcu-opt-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "选项字节",
        "RDP",
        "读保护",
        "量产安全"
      ],
      "question": "产品量产前为了防止竞争对手通过 SWD/JTAG 直接把你 STM32F407 里的固件读出来抄板，需要通过选项字节（Option Bytes）配置 Flash 读保护（RDP）。关于 RDP Level 0 / 1 / 2 的风险边界，下列说法完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "Level 2 和 Level 1 一样，只要拉高 `BOOT0` 进串口 ISP 执行一次全片擦除就能轻松解除保护恢复调试"
        },
        {
          "key": "B",
          "text": "Level 1 禁调试读且降级触发全擦（可复用）；Level 2 永久不可逆锁死调试口与选项字节"
        },
        {
          "key": "C",
          "text": "开启 Level 1 后芯片自身的 Bootloader 也无法再读写内部 Flash，因此无法兼容串口升级功能"
        },
        {
          "key": "D",
          "text": "Level 0 是最高安全级别，出厂默认即为永久不可逆加密状态"
        }
      ],
      "answer": "B",
      "explanation": "产线烧录和研发调试必须背死的一条保命红线：**开发板上千万不要手滑写 RDP Level 2（写入 `0xCC`）！** Level 2 是熔丝级永久锁死，一旦生效，SWD/JTAG、System Memory ISP、选项字节修改全部永久废除（只能靠你芯片里自己提前写好的 Bootloader 升级，如果 Bootloader 有 Bug 整颗芯片就彻底报废只能焊下来换新芯片！）。常规研发与量产保护用 **Level 1**（任意非 `0xAA` 且非 `0xCC` 值）：外部偷读不到 Flash，芯片内部自己跑的 Bootloader 照常能擦写 APP 升级（故 C 错），而且需要复用芯片时降回 Level 0 会硬件强制触发 Mass Erase 清空全部 Flash 既保了密又不废芯片！"
    },
    {
      "id": "v2-mcu-thmb-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "Thumb-2",
        "Cortex-M",
        "指令集",
        "代码密度"
      ],
      "question": "ARM Cortex-M3/M4（STM32F1/F4）采用的是 **Thumb-2** 指令集架构。相比早期 ARM7 需要在 32 位 ARM 状态和 16 位 Thumb 状态之间来回切换，Thumb-2 的核心优势是？",
      "options": [
        {
          "key": "A",
          "text": "在单一指令状态下无缝混编 16 位和 32 位指令，既保持接近 16 位 Thumb 的高代码密度（省 Flash），又具备 32 位指令的高性能"
        },
        {
          "key": "B",
          "text": "所有指令全部强制固定为 64 位宽度，以便单条指令同时完成浮点乘加和内存搬运"
        },
        {
          "key": "C",
          "text": "Thumb-2 指令集取消了所有条件跳转指令，因此不需要硬件流水线分支预测"
        },
        {
          "key": "D",
          "text": "Cortex-M4 同时完整兼容旧 32 位 ARM 指令集，程序可以在 `main()` 中随时清零 PC 最低位切回 ARM 状态加速"
        }
      ],
      "answer": "A",
      "explanation": "Thumb-2 通过指令编码前缀让解码器直接识别当前是 16 位短指令还是 32 位长指令，在单一状态里自由混编，把 Flash 占用压低约 30% 的同时性能几乎不打折。并且再次串联起之前 Bootloader 跳转的知识点：**Cortex-M 系列根本不支持传统 ARM 状态（D 错）**，所以跳转目标函数地址的 bit0 必须恒为 `1`（标识 Thumb 状态），清零 bit0 会立刻触发 `UsageFault(INVSTATE)`！"
    },
    {
      "id": "v2-mcu-priv-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "特权级",
        "非特权级",
        "SVC",
        "Handler模式",
        "Cortex-M"
      ],
      "question": "关于 ARM Cortex-M 内核的运行模式（Thread 线程模式 / Handler 处理者模式）与访问权限（特权级 Privileged / 非特权级 Unprivileged），下列说法准确的是？",
      "options": [
        {
          "key": "A",
          "text": "非特权级任务可以直接关闭全局中断 `__disable_irq()` 以及修改 `SCB->VTOR` 向量表地址"
        },
        {
          "key": "B",
          "text": "Handler 模式恒特权；非特权 Thread 不能直接改 `CONTROL` 提权，须经 `SVC` 陷入特权态"
        },
        {
          "key": "C",
          "text": "所有外部外设中断都运行在非特权级下，只有 `main()` 主函数运行在特权级下"
        },
        {
          "key": "D",
          "text": "处于非特权级的 Thread 任务只需执行一句 `__set_CONTROL(0)` 就能随时自行切换回特权级"
        }
      ],
      "answer": "B",
      "explanation": "这就把 MCU 裸机/RTOS 权限隔离和以后你要学的 **Linux 用户态/内核态切换（系统调用）** 打通了底层血脉！在 Cortex-M 里，如果一个任务被降到了非特权级（`CONTROL.nPRIV = 1`），它就被剥夺了直接写 `SCB`/`NVIC`/`PRIMASK`/`CONTROL` 等系统核心寄存器的权限（D、A 错，强写直接忽略或触发 MemManage 异常！），就像 Linux 用户态程序不能直接关硬件中断一样。想做特权操作，唯一合法的门就是触发 **`SVC`（Supervisor Call）软中断** 陷入恒为特权级的 Handler 模式（FreeRTOS 启动第一个任务 `prvStartFirstTask()` 正是用 `SVC 0` 拉起第一个任务的！）。"
    },
    {
      "id": "v2-mcu-mpu-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "MPU",
        "内存保护",
        "栈溢出",
        "DMA"
      ],
      "question": "STM32F407/H7 内置了 **MPU（内存保护单元）**（注意不是 Linux 芯片上的 MMU）。下列哪项功能是 MPU **能够**做到、而哪项是只有 MMU 才能做到的？",
      "options": [
        {
          "key": "A",
          "text": "MPU 可做物理分区权限/XN/禁缓存保护，但不能做虚拟地址到物理地址的页表映射"
        },
        {
          "key": "B",
          "text": "MPU 可以为每个 FreeRTOS 任务建立独立的 4GB 虚拟地址空间，支持缺页中断和磁盘交换分区"
        },
        {
          "key": "C",
          "text": "MPU 可以自动扩大物理 SRAM 容量，把原本 128KB 的内存虚拟映射成 2MB 给应用使用"
        },
        {
          "key": "D",
          "text": "MPU 只能在芯片复位后的 Bootloader 阶段启用，进入 FreeRTOS 调度器后必须彻底关闭"
        }
      ],
      "answer": "A",
      "explanation": "把 **MPU（Memory Protection Unit）** 和 **MMU（Memory Management Unit）** 彻底分清，面试官问“STM32 能不能跑标准 Linux？”你就一针见血：**标准 Linux 依赖 MMU 做虚拟内存页表映射和进程地址空间隔离，STM32F4/H7 只有 MPU 没有 MMU，所以跑不了标准 Linux（只能跑 RTOS 或无虚拟内存的 uClinux）**！但 MPU 在高可靠单片机和 H7 开发中依然大有用武之地：① 在任务栈底下方划一块 32B 的 `NO_ACCESS` 保护带，一发生栈溢出瞬间硬件抓现行触发 `MemManage` 异常；② 在 STM32H7 上把 DMA 缓冲区所在 SRAM 配成 `Non-Cacheable`，彻底免去手写 Clean/Invalidate；③ 把 SRAM 标为 `XN`（Execute Never）防栈溢出代码注入。"
    },
    {
      "id": "v2-mcu-fsm2-1",
      "category": "单片机与STM32/RTOS",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "裸机调度",
        "状态机",
        "AHT20",
        "BH1750",
        "时间预算"
      ],
      "question": "在你的 STM32F103 裸机环境监测系统中，AHT20 单次测量转换需等待约 `80 ms`，BH1750 高分辨率采集需等待约 `120 ms`，同时主循环还需兼顾 LCD 刷新和 `< 1s` 的声光报警响应。如果不使用 RTOS，下列哪种裸机设计最符合时间片预算且响应最快？",
      "options": [
        {
          "key": "A",
          "text": "在主循环里发完 AHT20 触发命令后直接 `HAL_Delay(80)` 死等，读完再发 BH1750 命令并 `HAL_Delay(120)` 死等"
        },
        {
          "key": "B",
          "text": "直接忽略手册的 80ms 和 120ms 转换时间，发完命令下一微秒立刻强行读回 I2C 数据以提高主循环频率"
        },
        {
          "key": "C",
          "text": "用定时器维护 1ms 时基，将两个传感器拆为“发测量命令→记录时间戳立即返回→非阻塞轮询到期再读数据”的状态机，让主循环高速空转兼顾按键与报警"
        },
        {
          "key": "D",
          "text": "把 AHT20 的 80ms 延时和 BH1750 的 120ms 延时全都塞进 `TIM2_IRQHandler` 中断服务函数里执行，彻底解放主循环"
        }
      ],
      "answer": "C",
      "explanation": "完美提炼你 STM32F103 裸机监测项目的核心调度思想！传感器内部 ADC 转换那 80ms 和 120ms 是器件自己干活，MCU 压根不需要干等着！把阻塞的 `HAL_Delay(80)` 拆成状态机：**`STATE_TRIGGER` 发完 I2C 触发命令记下 `t_start = g_ms_tick` 立刻切到 `STATE_WAIT` 并返回主循环**；主循环飞快地继续跑按键扫描、LCD 局部刷新、超阈值声光报警判断；直到 `(uint32_t)(g_ms_tick - t_start) >= 80U` 到点，再进 `STATE_READ` 读走数据！这样甚至可以让 AHT20 和 BH1750 并行在各自芯片内部转换，主循环响应延迟压到毫秒级，这就是裸机多任务协作调度的最高境界！"
    },
    {
      "id": "v2-bus-uart-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "UART",
        "帧格式",
        "LSB",
        "串口"
      ],
      "question": "使用示波器或逻辑分析仪抓取 STM32 标准 UART（配置为 `8N1`：8 位数据、无校验、1 位停止位）发送字节 `0x53`（二进制 `0101_0011`）的 TX 引脚波形。从空闲状态开始，TX 线上按时间先后顺序出现的比特电平序列是？",
      "options": [
        {
          "key": "A",
          "text": "空闲低 → 起始位 `1` → `1, 1, 0, 0, 1, 0, 1, 0`（LSB 先发）→ 停止位 `0`"
        },
        {
          "key": "B",
          "text": "空闲高 → 起始位 `0` → `0, 1, 0, 1, 0, 0, 1, 1`（MSB 先发）→ 停止位 `1`"
        },
        {
          "key": "C",
          "text": "空闲高 → 起始位 `0` → `1, 1, 0, 0, 1, 0, 1, 0`（LSB 先发）→ 停止位 `1`"
        },
        {
          "key": "D",
          "text": "空闲高 → 起始位 `1` → `0, 1, 0, 1, 0, 0, 1, 1`（MSB 先发）→ 停止位 `0`"
        }
      ],
      "answer": "C",
      "explanation": "抓逻辑分析仪波形排串口故障必须刻在脑子里的三条物理规范：① UART 空闲态恒为**高电平（1）**；② 起始位拉低为 **`0`**（产生一个清晰的下降沿唤醒接收端对齐采样时钟），停止位拉高为 **`1`**（确保下一字节到来前必有一次高→低跳变）；③ 数据位严格按 **LSB First（低位先发）**！把 `0x53 = 0b0101_0011` 从最右边的 bit0 往左读出，就是 `1, 1, 0, 0, 1, 0, 1, 0`！顺便对比记忆：**I2C 是 MSB First，SPI 默认也是 MSB First（可配），只有 UART 是 LSB First**。"
    },
    {
      "id": "v2-bus-uart-2",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "UART",
        "波特率",
        "计算推演",
        "Bootloader"
      ],
      "question": "在你的 Bootloader 串口升级中，若 UART 配置为 `115200 bps`、`8N1` 格式（无校验、1 停止位），在不计任何协议包头和 ACK 握手等待的纯理论极限下，传输 `375 KB`（`384,000` 字节）固件至少需要约多少秒？",
      "options": [
        {
          "key": "A",
          "text": "约 `40.0` 秒（按每字节 12 bit 帧长计算）"
        },
        {
          "key": "B",
          "text": "约 `3.3` 秒（按每字节 1 bit 计算）"
        },
        {
          "key": "C",
          "text": "约 `26.7` 秒（按每字节 8 bit 计算）"
        },
        {
          "key": "D",
          "text": "约 `33.3` 秒（按每字节 10 bit 帧长计算）"
        }
      ],
      "answer": "D",
      "explanation": "非常贴近你简历里的真实数字（你的 375KB 固件实测约 **37 秒**完成升级！）：`8N1` 格式每发 1 字节有效数据，总线上实际要跑 `1 起始位 + 8 数据位 + 1 停止位 = 10 bit`！因此 `115200 bps` 的最大有效字节吞吐率是 `115200 / 10 = 11520 字节/秒`。算一下：`384,000 / 11,520 = 33.33 秒`！加上逐包协议头、CRC 字节、扇区擦写和逐包 ACK 往返耗时多出约 3.7 秒，总共 37 秒——数学和你的实测严丝合缝！面试官如果问“你 375KB 升级 37 秒瓶颈在哪儿”，你脱口而出“115200bps 理论极限就 33.3 秒，总线利用率已高达 90%，提速空间在切 460800/921600bps 或加大单包 payload”，直接降维打击！"
    },
    {
      "id": "v2-bus-uart-3",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "UART",
        "ORE溢出错误",
        "HAL库",
        "串口卡死",
        "排错"
      ],
      "question": "在 STM32 使用 HAL 库 `HAL_UART_Receive_IT()` 接收 ESP32 高速串口数据时，跑着跑着突然发现串口彻底收不到任何新数据了（中断再也不进），但发送依然正常。调试查看 `USART->SR` 发现 **`ORE = 1`（Overrun Error 溢出错误）**。最常见的诱因与根治办法是？",
      "options": [
        {
          "key": "A",
          "text": "只需把串口波特率从 115200 提高到 921600，就能彻底杜绝 `ORE` 接收溢出错误发生"
        },
        {
          "key": "B",
          "text": "高优中断阻塞致旧 `DR` 未读触发 `ORE`，HAL 自动停收，须在错误回调清 `ORE` 并重启"
        },
        {
          "key": "C",
          "text": "`ORE = 1` 表示串口 TX 和 RX 线在 PCB 上接反了，必须拿烙铁飞线交换两根引脚才能恢复"
        },
        {
          "key": "D",
          "text": "STM32 硬件在 `ORE = 1` 时会自动永久烧断 RX 引脚内部保险丝，芯片必须重新上电才能恢复"
        }
      ],
      "answer": "B",
      "explanation": "STM32 HAL 库串口接收“跑几小时莫名哑火”的头号经典元凶就是 **`ORE`（Overrun Error）**！当另一个高优先级中断（或擦 Flash / 长临界区）耽误了 CPU 超过 1 个字节时间（115200bps 下仅 `87 μs`！），新字节到达移位寄存器而上一字节还在 `DR` 里没读走，硬件立刻置位 `ORE`。更要命的是：在 HAL 库里一旦发生 `ORE`/`FE`/`NE` 错误，`HAL_UART_IRQHandler` 会把接收状态机直接置回 `READY` 并**关掉 `RXNE` 中断**！如果你没实现 `HAL_UART_ErrorCallback()` 清标志并重新拉起接收，串口就永远装死了！根治双保险：**改用循环 DMA 接收大幅放宽容错窗口 + 务必在 `HAL_UART_ErrorCallback` 中清错并重启接收**。"
    },
    {
      "id": "v2-bus-i2c1-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "I2C",
        "起始停止信号",
        "时序",
        "逻辑分析仪"
      ],
      "question": "用逻辑分析仪排查 AHT20 / BH1750 的 I2C 通信波形时，如何一眼精准识别出 I2C 协议规定的 **START（起始）**、**STOP（停止）** 以及 **有效数据位** 的合法采样规则？",
      "options": [
        {
          "key": "A",
          "text": "SDA 高电平时：SCL 下降沿为 START、上升沿为 STOP；每个字节的 ACK 位由发送方自己拉低确认"
        },
        {
          "key": "B",
          "text": "SCL 高时 SDA 降为 START、升为 STOP；传数据时 SDA 仅在 SCL 低时变、高时保持稳定"
        },
        {
          "key": "C",
          "text": "START 和 STOP 由独立的片选线 CS 电平跳变决定，SDA 在 SCL 任意时刻均可自由翻转"
        },
        {
          "key": "D",
          "text": "SCL 低电平时：SDA 下降沿为 START、上升沿为 STOP；数据传输期间 SDA 必须在 SCL 高电平时完成翻转"
        }
      ],
      "answer": "B",
      "explanation": "就凭这一句话就能徒手看懂任何 I2C 波形和手撸软件模拟 I2C：\n- **规则区（传数据）**：**SCL 高电平期间，SDA 必须稳如泰山**供接收方采样；SDA 只能在 **SCL 低电平**期间偷偷改变电平；\n- **打破规则即控制信号**：如果在 **SCL 高电平**期间 SDA 居然跳变了——往下跳（高→低）就是 **START**，往上跳（低→高）就是 **STOP**！\n- **ACK 应答**：每发完 8 位数据后的第 9 个 SCL 时钟，**发送方释放 SDA，由接收方拉低 SDA（`0`）表示 ACK**，保持高（`1`）表示 NACK（A 错把收发方搞反了）。"
    },
    {
      "id": "v2-bus-i2c1-2",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "I2C",
        "上拉电阻",
        "RC时间常数",
        "单板硬件"
      ],
      "question": "在 STM32 挂接 AHT20 和 BH1750 的 I2C 总线上（总线分布电容约 `100 pF`，跑 `400 kHz` 快速模式），硬件误焊了两颗 `100 kΩ` 的超大上拉电阻。用示波器观察 SCL/SDA 波形并分析通信失败原因，最贴合实际的现象是？",
      "options": [
        {
          "key": "A",
          "text": "上拉阻值过大导致拉低时的灌电流暴增至数百毫安，直接烧毁 STM32 的 I2C 开漏下管"
        },
        {
          "key": "B",
          "text": "上拉阻值过大导致 RC 充电时间常数极大，高电平上升沿被严重拖缓成斜坡/三角波，高电平未达阈值即被下拉致通信失败"
        },
        {
          "key": "C",
          "text": "只要开启 STM32 引脚内部 40kΩ 上拉电阻，400kHz 快速模式就绝不会受外部上拉阻值影响"
        },
        {
          "key": "D",
          "text": "上拉阻值越大上升沿越陡峭，通信失败是因为 `100 kΩ` 引起了严重的高频振铃过冲"
        }
      ],
      "answer": "B",
      "explanation": "把模电 `τ = R × C` 融进 I2C 排错！开漏总线拉低靠 MOS 管导通（阻值仅几十 Ω，下降沿极快），但**变高完全靠上拉电阻对总线寄生电容 `C_bus` 充电**！算一下时间常数：`100 kΩ × 100 pF = 10 μs`——而 `400 kHz` I2C 一个完整周期才 **`2.5 μs`**（高电平仅约 1μs）！电压还没爬到 1V，下一个下降沿就已经来了，示波器上看就是锯齿状矮三角波，芯片根本识别不出高电平！同理，内部 40kΩ 上拉对 400kHz 也太弱（C 错）。实战上拉阻值需要折中权衡：**不能太大（拖慢上升沿）也不能太小（拉低时灌电流过大费电、低电平抬高超过 `V_IL`）**，3.3V 下 100kHz 常用 `4.7 kΩ`，400kHz 常用 `2.2 kΩ`！"
    },
    {
      "id": "v2-bus-i2c1-3",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "I2C",
        "AHT20",
        "排错",
        "NACK"
      ],
      "question": "你在 STM32F103 裸机监测项目里排查 AHT20 上电首读失败，抓逻辑分析仪发现主机发完 START 和 7 位地址加写位（`0x70`）后，第 9 个时钟周期 SDA 保持高电平（**NACK**）。按你简历的“供电、I2C 总线、器件状态、应用数据”四层排查法，以下哪项**不可能**是导致此处地址阶段 NACK 的原因？",
      "options": [
        {
          "key": "A",
          "text": "AHT20 内部的温湿度 20 位换算公式写错了除数 `2^20`，导致应用层温度算成了负数"
        },
        {
          "key": "B",
          "text": "软件把 7 位地址 `0x38` 忘记左移 1 位直接当成 8 位字节发了出去，总线发的是 `0x38` 而非 `0x70`"
        },
        {
          "key": "C",
          "text": "AHT20 刚上电未等够手册要求的稳定初始化时间（约 20~40ms），器件内核尚未就绪响应地址"
        },
        {
          "key": "D",
          "text": "传感器焊反/虚焊、供电欠压，或者 SCL/SDA 接反导致从机根本没识别到有效 START 与地址"
        }
      ],
      "answer": "A",
      "explanation": "按分层隔离定位的思维一秒排除：地址字节后的第 9 个时钟就收到 **NACK**，说明**物理层/链路层压根没和从机握上手**！可能的原因集中在下三层：① 供电未稳或器件刚上电还在复位窗口（AHT20 上电须等 40ms，且刚测完 80ms 转换中也可能 NACK）；② HAL 库要求传左移后的 8 位地址 `0x38 << 1 = 0x70`，漏左移直接发 `0x38` 是新手第一大坑；③ 硬件接线/虚焊/上拉缺失。而 A 项是早已读回 6 字节之后的应用层数学换算，根本不会导致地址阶段 NACK！"
    },
    {
      "id": "v2-bus-i2c2-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "I2C",
        "多主仲裁",
        "线与",
        "开漏"
      ],
      "question": "I2C 总线上挂了两个主设备 Master1 和 Master2，某时刻两者几乎同时发起传输：Master1 发送高电平 `1`，Master2 发送低电平 `0`。关于 I2C 的多主总线仲裁机制，下列描述正确的是？",
      "options": [
        {
          "key": "A",
          "text": "I2C 总线靠外部专门的仲裁控制线 `ARB` 决定主权，SDA 线不参与仲裁判断"
        },
        {
          "key": "B",
          "text": "两台主机会发生物理碰撞导致波形损坏，双方必须同时发 STOP 退避随机时间后重新发包"
        },
        {
          "key": "C",
          "text": "发送高电平 `1` 的 Master1 优先级更高赢得仲裁，强制把 Master2 踢下总线复位"
        },
        {
          "key": "D",
          "text": "线与使总线为 `0`，Master1 回读不符自动退仲裁变从机，Master2 零丢字节无损续发"
        }
      ],
      "answer": "D",
      "explanation": "I2C 和 CAN 共享同一个极优雅的思想——**线与（Wired-AND）非破坏性逐位仲裁**！因为开漏总线上只要有一家拉低 `0`，整条 SDA 线就是 `0`（低电平占优）。每个主机在发数据的同时都在回读 SDA 实际电平：发 `0` 的 Master2 回读到 `0` 一切如常，**一个比特都没坏，继续无损往下发**；而发 `1`（释放 SDA）的 Master1 回读却发现线上是 `0`，立刻明白“有别人也在说话而且人家赢了”，立马闭嘴退出主控态、安静等待 STOP 信号！全程零冲突重传、零字节损毁（B 把 I2C 和老式以太网 CSMA/CD 混为一谈）。"
    },
    {
      "id": "v2-bus-i2c2-2",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "I2C",
        "时钟延展",
        "Clock Stretching",
        "软件模拟I2C"
      ],
      "question": "部分智能 I2C 传感器（从机）在来不及准备好数据时，会使用协议允许的 **时钟延展（Clock Stretching）** 机制。如果用 STM32 软件模拟 I2C（Bit-Banging）驱动这类从机，忽略时钟延展会造成什么问题？底层物理过程是什么？",
      "options": [
        {
          "key": "A",
          "text": "从机忙时拉低 SCL 暂停时钟；主机释放 SCL 后须轮询确认其真变高才能继续"
        },
        {
          "key": "B",
          "text": "时钟延展只存在于 SPI 总线中，I2C 的 SCL 只能由主机单向驱动，从机无权拉低 SCL"
        },
        {
          "key": "C",
          "text": "从机忙时会拉低主机芯片的 NRST 复位引脚，强迫主机重新上电等待"
        },
        {
          "key": "D",
          "text": "从机忙时会主动把 SCL 频率提高 10 倍，提醒主机加快读取速度清空缓冲区"
        }
      ],
      "answer": "A",
      "explanation": "为什么连 I2C 的 **SCL 时钟线** 也必须配成开漏（Open-Drain）而不是推挽？答案就是 **多主时钟同步 + 从机时钟延展（Clock Stretching）**！当从机内部 ADC 还没算完或处理不过来时，从机直接用开漏下管把 SCL 拽在低电平不撒手；主机把 SCL 释放为高后，必须先**回读 SCL 引脚电平**确认从机已经松手（SCL 真的爬上高电平了，同时别忘加超时防死等！），再往下走半个周期。如果你的软件模拟 I2C 偷懒把 SCL 配成推挽或者不回读直接盲延时往下打脉冲，不仅通信全乱套，还可能直接把主机推挽上管和从机下拉管干短路！"
    },
    {
      "id": "v2-bus-i2c2-3",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "I2C",
        "总线死锁",
        "9个SCL脉冲",
        "可靠性"
      ],
      "question": "在 STM32 正在读取 I2C 传感器数据字节的第 3 位（恰巧传感器正在输出低电平 `0` 拉住 SDA）的瞬间，STM32 意外发生看门狗复位或调试器热复位重启了！重启后发现硬件 I2C 永远报 `BUSY` 无法通信，万用表测得 SCL 为高、SDA 被死死拉在 `0V`。最标准的软件自恢复手段是？",
      "options": [
        {
          "key": "A",
          "text": "把 SDA 引脚临时切成强推挽输出高电平 `1`，强行把传感器拉低的 SDA 硬拽回 3.3V"
        },
        {
          "key": "B",
          "text": "在代码里连续调用 10 次 `HAL_I2C_DeInit()` 和 `HAL_I2C_Init()`，STM32 硬件复位就能自动让外部传感器释放 SDA"
        },
        {
          "key": "C",
          "text": "无法通过软件恢复，只能让硬件工程师重新给整块主板拔插电源线断电重启"
        },
        {
          "key": "D",
          "text": "临时切开漏 GPIO 模拟最多 9 个 SCL 脉冲直到 SDA 弹高，补发 STOP 再重配硬件 I2C"
        }
      ],
      "answer": "D",
      "explanation": "这是嵌入式面试（尤其是传感器驱动岗！）最顶级的实战救命招——**I2C 9-Clock 死锁恢复**！还原死锁现场：STM32 突然复位了，但**从机传感器没断电**，它还傻傻地停在“发第 3 个 bit（低电平 `0`）”的状态里死拽着 SDA 等主机给剩下的时钟脉冲！主机重启后硬件 I2C 一看 SDA 是低的，直接判“总线正忙 `BUSY`”拒绝发 START，两边彻底死锁！\n\n解法极其巧妙：主机刚上电初始化 I2C 前（或超时检测到 `BUSY` 时），先把 SCL/SDA 切为普通开漏 GPIO，**手动敲出最多 9 个 SCL 时钟脉冲**（最坏情况从机还剩 8 位数据 + 1 位等待主机 NACK 才会松手！），一边敲一边检测 SDA 何时弹回高电平，一旦 SDA 释放立刻手动补一个 **STOP** 让从机状态机干净归零，然后再交回硬件 I2C 外设！\n\nB 错在只复位了 STM32 没复位外部从机；A 强推挽硬拽会造成电源短路烧毁芯片 IO！"
    },
    {
      "id": "v2-bus-spi-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "SPI",
        "CPOL",
        "CPHA",
        "模式匹配",
        "ST7789"
      ],
      "question": "配置 STM32 的 SPI2 驱动外设（如 ST7789 屏幕或 W25Q64 Flash）时，必须与器件手册严格匹配 `CPOL`（时钟极性）和 `CPHA`（时钟相位）。当配置为 **Mode 3（`CPOL=1, CPHA=1`）** 时，SCK 的空闲电平与数据采样边沿分别是？",
      "options": [
        {
          "key": "A",
          "text": "空闲为高电平，在第一个跳变沿（下降沿）采样数据"
        },
        {
          "key": "B",
          "text": "空闲为低电平，在第二个跳变沿（下降沿）采样数据"
        },
        {
          "key": "C",
          "text": "空闲为低电平，在第一个跳变沿（上升沿）采样数据"
        },
        {
          "key": "D",
          "text": "空闲为高电平，在第二个跳变沿（上升沿）采样数据"
        }
      ],
      "answer": "D",
      "explanation": "背死两句极简口诀，SPI 四种模式 3 秒推演零失误：\n- **`CPOL`（极性）决定空闲电平**：`0` = 空闲低电平，`1` = 空闲高电平；\n- **`CPHA`（相位）决定第几个边沿采样**：`0` = 第 1 个边沿采样，`1` = 第 2 个边沿采样！\n套进 **Mode 3（`CPOL=1, CPHA=1`）**：空闲高电平 → 第 1 个边沿必然是下降沿（数据移出变化），**第 2 个边沿必然是上升沿（锁存采样）**！顺带记住 **Mode 0（`0,0`：空闲低、上升沿采）** 和 **Mode 3（`1,1`：空闲高、上升沿采）** 是嵌入式芯片最常用的两种模式——你会发现它们俩都是在**上升沿采样**，所以不少 Flash（如 W25Qxx）同时兼容 Mode 0 和 Mode 3；而很多 ST7789 无 CS 模组固定要求 Mode 3，配成 Mode 0 就会花屏错位！"
    },
    {
      "id": "v2-bus-spi-2",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "SPI",
        "全双工",
        "移位寄存器",
        "Dummy字节"
      ],
      "question": "用 STM32 的 SPI 读取外部 Flash（如 W25Q64）或加速度计寄存器时，哪怕主机根本不想给从机发有效数据，代码里依然必须调用 `SPI_TransmitReceive` 发送等量的无效字节（如 `0xFF` Dummy Byte）才能把从机数据读回来。根本硬件原因是？",
      "options": [
        {
          "key": "A",
          "text": "因为外部传感器规定必须收到连续 `0xFF` 作为暗号密码，才会解锁内部寄存器允许主机读取"
        },
        {
          "key": "B",
          "text": "因为 SPI 是半双工总线，必须先发一个字节占位再切换方向把数据从同一根线收回来"
        },
        {
          "key": "C",
          "text": "STM32 的 SPI 硬件不支持单向只读，发送 `0xFF` 只是 HAL 库软件强加的多余参数"
        },
        {
          "key": "D",
          "text": "SPI 是主从环形移位寄存器，须主机写 `DR` 触发 SCK 脉冲才能把从机位摇回 MISO"
        }
      ],
      "answer": "D",
      "explanation": "把 SPI 主机和从机想象成两个首尾相连的 8 位移位寄存器转盘：SCK 时钟脉冲**只能由主机产生**，而且主机 SPI 硬件只有在软件往发送缓冲区 `TX` 塞进一个字节时，才会驱动时钟发生器打出 8 个 SCK 脉冲！每打 1 个脉冲，主机通过 MOSI 推出 1 位的同时，从机通过 MISO 推回 1 位——**收发永远同时发生、1 进 1 出**！所以想“只读 4 字节”，主机就必须发 4 个 Dummy 字节（常选 `0xFF` 或 `0x00`）去把 32 个 SCK 脉冲“摇”出来，顺便把从机里的 4 字节给转回主机 `RX` 寄存器。"
    },
    {
      "id": "v2-bus-spi-3",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "SPI",
        "DMA",
        "CS片选",
        "BSY标志",
        "ST7789"
      ],
      "question": "在你的 STM32F407 天气时钟中，用 SPI2+DMA1 给 ST7789 刷屏时，软件手动控制 `CS` 片选引脚（发前拉低、发完拉高）。如果在 **DMA1 传输完成中断（TCIF）** 触发的瞬间就立刻把 `CS` 拉高（或立刻翻转 `DC` 命令/数据脚），偶发最后 1~2 个像素丢失或花屏。根因与正确做法是？",
      "options": [
        {
          "key": "A",
          "text": "ST7789 屏幕不需要 `CS` 引脚，只要在传输中途把 `CS` 一直保持高电平就能彻底消除花屏"
        },
        {
          "key": "B",
          "text": "因为 `CS` 是用 `GPIO->BSRR` 拉高的速度太慢，必须改用 `GPIO->ODR |=` 才能跟上 DMA 完成中断"
        },
        {
          "key": "C",
          "text": "DMA1 传输完成中断触发得太晚，必须改在 DMA 半满中断（HTIF）里提前拉高 `CS` 才能对齐末像素"
        },
        {
          "key": "D",
          "text": "DMA 完成只说明末字节刚进 `TX` 缓冲，拉高 `CS`/切 `DC` 前须等 `TXE=1` 且 `BSY=0`"
        }
      ],
      "answer": "D",
      "explanation": "这是用 SPI+DMA 刷屏幕/写 Flash 时 99% 的工程师都踩过的极品时序坑！搞清这条物理流水线：\n`SRAM ──(DMA)──▶ SPI_DR (TX缓冲) ──▶ 硬件移位寄存器 ──▶ MOSI/SCK 引脚`\n当 DMA 触发完成中断（TCIF）时，只说明 DMA 刚刚把**最后一个半字塞进了 `SPI_DR`**，此时硬件移位寄存器里很可能还有最后 16 个比特正在吭哧吭哧往 MOSI 引脚上打时钟！如果你这一微秒就迫不及待把 `CS` 拉高（或者把 ST7789 的 `DC` 脚从数据切回命令准备发下一条指令），最后 1 个像素直接被腰斩砍断！正确铁律：**在拉高 `CS` 或切换 `DC` 引脚之前，必须检查 `while (SPI2->SR & SPI_SR_BSY);`（HAL 库 `HAL_SPI_TxCpltCallback` 内部正是等完 `BSY==0` 才回调的，但自己裸写 DMA 中断时极易漏掉！）**。"
    },
    {
      "id": "v2-bus-can1-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "CAN",
        "差分电平",
        "显性隐性",
        "物理层"
      ],
      "question": "关于高速 CAN 总线（ISO 11898，使用 `CAN_H` 和 `CAN_L` 两根差分线）的物理电平与逻辑位定义，下列描述完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "显性电平代表逻辑 `1`（压差 `2V`）；隐性电平代表逻辑 `0`（压差 `0V`），空闲时总线处于显性态"
        },
        {
          "key": "B",
          "text": "当一个节点发隐性 `1`、另一节点同时发显性 `0` 时，两路电平相互抵消导致总线出现 `1V` 非法态"
        },
        {
          "key": "C",
          "text": "显性逻辑 `0`（压差 `≈2V`）；隐性逻辑 `1`（压差 `≈0V`），总线空闲时处于隐性态"
        },
        {
          "key": "D",
          "text": "CAN 总线靠单端 `CAN_H` 对地电压高低判断 `0/1`，`CAN_L` 只是普通备用电源地线"
        }
      ],
      "answer": "C",
      "explanation": "牢记 CAN 物理层核心映射：**显性（Dominant）= 逻辑 `0`（`V_diff = CAN_H - CAN_L ≈ 2V`）；隐性（Recessive）= 逻辑 `1`（`V_diff ≈ 0V`，总线空闲时处于隐性态）**！因为收发器靠压差 `CAN_H - CAN_L` 判别信号，外界电磁干扰同时耦合到双绞线两根线上产生的共模电压会被直接相减抵消，这就是 CAN 在汽车发动机舱强干扰下依然稳如泰山的物理根基。同时“显性 `0` 覆盖隐性 `1`”的线与特性，直接撑起了整个 CAN 总线的无损仲裁机制！"
    },
    {
      "id": "v2-bus-can1-2",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "CAN",
        "非破坏性仲裁",
        "帧ID",
        "优先级"
      ],
      "question": "在 CAN 总线上，节点 X 试图发送标准数据帧（ID = `0x102`），节点 Y 在同一微秒试图发送标准数据帧（ID = `0x105`），节点 Z 试图发送同 ID 的远程帧（ID = `0x102`, `RTR = 1`）。经逐位仲裁后，最终赢得总线发送权的是？",
      "options": [
        {
          "key": "A",
          "text": "三个节点全部碰撞退避，等待随机毫秒后再重新竞争总线"
        },
        {
          "key": "B",
          "text": "节点 X（`0x102` 数据帧），ID 小优先且数据帧优于远程帧"
        },
        {
          "key": "C",
          "text": "节点 Z（`0x102` 远程帧），因为远程帧请求数据比普通数据帧享有更高硬件特权"
        },
        {
          "key": "D",
          "text": "节点 Y（`0x105`），因为帧 ID 数值越大优先级越高"
        }
      ],
      "answer": "B",
      "explanation": "把 CAN 仲裁法则一次吃透（面试百分百必考）：\n1. 因为显性 **`0`** 盖过隐性 **`1`**，仲裁段从最高位（MSB）逐位比拼，谁先发出 `0` 谁就赢——所以 **ID 数值越小，优先级越高**！对比 `0x102`（`...0010`）和 `0x105`（`...0101`），节点 Y 在倒数第 3 位发 `1` 却回读到 `0`，立刻自动退出仲裁转为接收态；\n2. 节点 X 和节点 Z 的 11 位 ID 一模一样，紧接着比拼紧随 ID 后的 **`RTR` 位**：**数据帧 `RTR = 0`（显性），远程帧 `RTR = 1`（隐性）**！于是节点 X 的显性 `0` 压倒节点 Z 的隐性 `1`，最终节点 X 毫发无损赢得总线直接发完！同理，同前 11 位 ID 时标准帧（`IDE=0`）优先于扩展帧（`IDE=1`）。"
    },
    {
      "id": "v2-bus-can1-3",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "CAN",
        "帧格式",
        "标准帧",
        "扩展帧",
        "DLC"
      ],
      "question": "关于经典 CAN 2.0A/2.0B 数据帧结构的描述，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "CAN 帧头包含源节点地址和目标节点地址字段，采用点对点单播寻址"
        },
        {
          "key": "B",
          "text": "CAN 数据帧的 ACK 槽由发送节点自己填充显性 `0`，用来告诉接收方数据已发完"
        },
        {
          "key": "C",
          "text": "标准帧 ID 为 8 位、扩展帧 ID 为 16 位，单帧最多携带 64 字节有效载荷"
        },
        {
          "key": "D",
          "text": "标准 ID 11 位、扩展 ID 29 位，单帧数据段最多携带 **8 字节**载荷"
        }
      ],
      "answer": "D",
      "explanation": "经典 CAN 2.0 必须记准这三个核心参数：**11 位标准 ID / 29 位扩展 ID / 最多 8 字节数据**（CAN FD 才扩展到最多 64 字节，故 C 错）。特别注意 **A 和 B 是面试极爱考的概念辨析**：\n- CAN 是**面向消息内容广播**的，帧里根本没有“源地址/目标地址”（A 错），ID 代表的是“这条消息是什么含义以及有多紧急”（比如 `0x100` 代表电机转速），总线上所有节点都收到，靠各自硬件过滤器决定要不要收；\n- **ACK 槽（B 错）**：发送节点在 ACK 槽发的是**隐性 `1`**，总线上**只要有任意一个其他正常节点**正确通过了 CRC 校验，就会在这个时隙把总线拉成**显性 `0`** 应答！这也是为什么你拿**单块 STM32 开发板不接第二个 CAN 节点**直接跑 Normal 模式发包一定会疯狂重发并报错（没人给你拉 ACK 显性 `0`！单板自测必须切 Loopback 回环模式！）。"
    },
    {
      "id": "v2-bus-can2-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "CAN",
        "波特率",
        "位定时",
        "计算推演"
      ],
      "question": "在 STM32F407 上（`APB1 = 42 MHz`），配置 `CAN1` 预分频器 `Prescaler = 6`、`BS1 = 11 Tq`、`BS2 = 2 Tq`（固定同步段 `Sync_Seg = 1 Tq`）。此时 CAN 总线的实际波特率与采样点位置分别是？",
      "options": [
        {
          "key": "A",
          "text": "波特率 `1 Mbps`，采样点位于 `78.6%`（`11/(1+11+2)`）"
        },
        {
          "key": "B",
          "text": "波特率 `250 kbps`，采样点位于 `85.7%`（`(1+11)/(1+11+2)`）"
        },
        {
          "key": "C",
          "text": "波特率 `500 kbps`，采样点位于 `85.7%`（`(1+11)/(1+11+2)`）"
        },
        {
          "key": "D",
          "text": "波特率 `500 kbps`，采样点位于 `14.3%`（`2/(1+11+2)`）"
        }
      ],
      "answer": "C",
      "explanation": "直接手算两步秒杀 CAN 波特率配参：\n1. **单个时间份额 `Tq`**：`f_Tq = 42 MHz / 6 = 7 MHz`；一个完整的位时间包含 `Sync_Seg(固定 1) + BS1(11) + BS2(2) = 14 Tq`；因此波特率 = `7,000,000 / 14 = 500,000 bps = 500 kbps`！\n2. **采样点位置**：位于 `BS1` 结束、`BS2` 开始的交界处，即 `(1 + BS1) / (1 + BS1 + BS2) = 12 / 14 = 85.7%`！符合 CiA 汽车行业推荐标准（≤500kbps 推荐 87.5%，800kbps 推荐 80%，1Mbps 推荐 75%），能给总线传播延迟和相位重同步留足余量！"
    },
    {
      "id": "v2-bus-can2-2",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "CAN",
        "硬件过滤器",
        "掩码模式",
        "列表模式"
      ],
      "question": "STM32 的 bxCAN 控制器内置多组硬件过滤器，支持 **掩码模式（Mask Mode）** 与 **列表模式（List Mode）**。如果总线上有几百种不同 ID 的报文，而你的节点只想放行 ID 为 `0x200 ~ 0x207` 这一连续区间的 8 个标准帧、其余全部由硬件直接丢弃不打扰 CPU，最省过滤器资源的配置方式是？",
      "options": [
        {
          "key": "A",
          "text": "用 1 组**掩码模式**：基准 ID `0x200`、掩码 `0x7F8`（高 8 位匹配、低 3 位忽略）"
        },
        {
          "key": "B",
          "text": "使用**列表模式**把 `0x200` 填进去即可自动匹配到 `0x207` 的全部 8 个 ID"
        },
        {
          "key": "C",
          "text": "关闭所有硬件过滤器，让全部报文进入接收中断后由 CPU 用 `if` 过滤最省总线带宽"
        },
        {
          "key": "D",
          "text": "使用掩码模式并把掩码全设为 `0x000`，就能精确只放行 `0x200 ~ 0x207`"
        }
      ],
      "answer": "A",
      "explanation": "把掩码逻辑像子网掩码一样理解：掩码里为 **`1` 的位必须与基准 ID 严格一致**，为 **`0` 的位表示“不关心（任意 0/1 都放行）”**！`0x200 ~ 0x207` 的 11 位二进制高 8 位完全相同（`010_0000_0xxx`），只有最低 3 位在 `000 ~ 111` 变化。所以基准 ID 填 `0x200`、11 位掩码填 `0b111_1111_1000 = 0x7F8`，只用 **1 组过滤器**就能精准放行这 8 个 ID，把其余无关报文挡在硬件门外，极大减轻 CPU 中断负担！（注：STM32 过滤器寄存器对齐配置时别忘了把 11 位标准 ID 左移 5 位放到高 bit[15:5]！）\n\nD 错在掩码全 `0x000` 是“全都不关心”，会把总线上**所有报文全部放行**（调试抓包时常用）。"
    },
    {
      "id": "v2-bus-can2-3",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "CAN",
        "Bus-Off",
        "错误计数",
        "可靠性"
      ],
      "question": "某车载或工业 CAN 节点因为线束偶发短路干扰，发送错误计数器 **`TEC` 飙升超过 `255`**，节点进入 **Bus-Off（总线关闭）** 状态，彻底不再向总线发任何报文。关于 CAN 的错误界定机制与 Bus-Off 恢复策略，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "进入 Bus-Off 后硬件立刻物理烧毁 CAN 收发器芯片，只能更换新主板才能重新通信"
        },
        {
          "key": "B",
          "text": "进入 Bus-Off 是为了把该节点的发射功率加大一倍强行盖过总线干扰，无需恢复处理"
        },
        {
          "key": "C",
          "text": "按错误计数从主动→被动→Bus-Off 隔离故障防拖垮总线，开 `ABOM` 或重初始化可自恢复"
        },
        {
          "key": "D",
          "text": "STM32 的 CAN 控制器在 `ABOM = 0`（默认关闭自动离线管理）时也会自动脱离 Bus-Off，软件无需干预"
        }
      ],
      "answer": "C",
      "explanation": "CAN 之所以能在汽车安全领域称王，这套**三级容错自我隔离机制**功不可没：一旦某个故障节点（比如短路或时钟漂移）疯狂往总线上吐垃圾错帧，它的 `TEC`（发送错误计数）每次发错 `+8`、发对 `-1`，超过 127 降为“错误被动（不再主动发主动错误帧打断别人）”，超过 255 直接自我断网进 **Bus-Off**，保护整车其他几十个正常 ECU 不被一颗老鼠屎拖死！\n\n工程必踩坑就在 **D 选项**：CubeMX 里 `AutoBusOff (ABOM)` 默认常常是 `DISABLE`！如果不开 `ABOM = ENABLE` 且软件没做 Bus-Off 监控恢复，现场哪怕被静电打进一次 Bus-Off，线束明明早已正常了，节点却会**永远哑巴装死**直到断电重启！量产项目务必配好 `ABOM` 或按车规实现“快恢复/慢恢复”状态机。"
    },
    {
      "id": "v2-bus-rs485-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "RS485",
        "RS232",
        "差分传输",
        "通信距离"
      ],
      "question": "对比工业现场常见的 **RS232** 与 **RS485** 串行物理层标准，下列说法完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "两线制 RS485 支持收发双方在同一微秒全双工双向并发通信，不需要控制收发方向引脚"
        },
        {
          "key": "B",
          "text": "RS232 单端负逻辑点对点约 15m；RS485 两线差分半双工抗干扰强，可达 1200m 多点组网"
        },
        {
          "key": "C",
          "text": "RS232 支持一条总线上并联 32 个从机同时通信，而 RS485 只能连接一主一从两个点对点设备"
        },
        {
          "key": "D",
          "text": "RS485 和 UART 一样采用 0V/3.3V 单端 TTL 电平，只是软件协议头里多了节点地址字段"
        }
      ],
      "answer": "B",
      "explanation": "把 TTL UART、RS232、RS485 三者彻底分清：它们在 STM32 芯片内部**用的都是同一个 UART 外设控制器**（帧格式全是 8N1 起始+数据+停止），区别全在外部**电平转换收发器芯片**（如 MAX232 vs MAX485/SP3485）！RS232 靠拉高单端摆幅（±12V）略微抗干扰，但依然以公共地线为参考，拉长超过 15 米地电位差就把信号淹没了；RS485 改用 A/B 两线**差分传输**（`V_A - V_B > +0.2V` 判 `1`，`< -0.2V` 判 `0`），共模干扰直接相减抵消，轻松跑上千米、一条总线手拉手挂 32~256 个从机（Modbus RTU 最经典载体）！"
    },
    {
      "id": "v2-bus-rs485-2",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "RS485",
        "半双工",
        "DE引脚",
        "TC标志",
        "TXE标志"
      ],
      "question": "在 STM32 驱动半双工 RS485 收发器（如 SP3485，`DE=1` 发送、`DE=0` 接收）时，代码写成：\n```c\nRS485_TX_EN(); // 拉高 DE\nfor (int i = 0; i < len; i++) {\n    while (!(USART1->SR & USART_SR_TXE));\n    USART1->DR = buf[i];\n}\nRS485_RX_EN(); // 立刻拉低 DE 切回接收！\n```\n实测发现从机总是丢掉每帧数据的**最后一个字节**（导致 CRC 校验永远失败）。最根本的根因与修法是？",
      "options": [
        {
          "key": "A",
          "text": "`USART_SR_TXE` 是接收非空标志位，把 `TXE` 改成 `RXNE` 就能正常发完最后一个字节"
        },
        {
          "key": "B",
          "text": "`TXE=1` 仅表 `DR` 空、末字节仍在移位，拉低 `DE` 切接收前必须等待 **`TC=1`**"
        },
        {
          "key": "C",
          "text": "应该在发完最后一个字节前提前 1 字节拉低 `DE`，否则从机回复太快会撞车"
        },
        {
          "key": "D",
          "text": "SP3485 的 `DE` 引脚切换需要耗时 1 秒，必须在循环里每发 1 个字节就 `HAL_Delay(1000)`"
        }
      ],
      "answer": "B",
      "explanation": "这道题和前面 SPI+DMA 切 `CS` 等 `BSY=0` 是**一脉相承的双胞胎神坑**！记住 STM32 UART 发送的两个黄金标志位：\n- **`TXE`（Transmit Data Register Empty）**：发送缓冲 `DR` 空了，可以往里塞下一个字节（用于**连续塞数据**，保持总线背靠背无间隔满速发）；\n- **`TC`（Transmission Complete）**：不仅 `DR` 空了，而且**移位寄存器里最后 1 个字节的停止位也已经实打实送出 TX 引脚了**！\n发完最后一个字节写入 `DR` 后如果立刻拉低 `DE`，移位寄存器才发了半个起始位就被收发器一刀切断，从机收到的末字节直接残废！所以切 RS485 方向前（或发完进 Stop 低功耗前！），铁律必须等 **`while (!(USART1->SR & USART_SR_TC));`**（如果是 DMA 发 RS485，同样要在 UART 的 `TC` 回调而不是 DMA 回调里切回接收！）。"
    },
    {
      "id": "v2-bus-rs485-3",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "RS485",
        "偏置电阻",
        "失效保护",
        "抗干扰"
      ],
      "question": "一条半双工 RS485 总线上所有节点都处于接收态（全部收发器关闭驱动，总线空闲高阻）时，如果没有外接失效保护偏置电阻（或收发器无内置真失效保护），A、B 两线差分电压趋近于 `0V`，落在标准不确定区（`-200mV ~ +200mV`）。这在工程现场最容易引起什么怪现象？",
      "options": [
        {
          "key": "A",
          "text": "收发器输出随噪声随机抖动，导致串口在总线空闲时不断误收乱码与帧错误"
        },
        {
          "key": "B",
          "text": "A、B 压差为 0V 等价于逻辑 `1` 空闲态，因此任何收发器都完全不需要上下拉偏置电阻"
        },
        {
          "key": "C",
          "text": "STM32 的 UART 会自动把波特率清零并锁死在低功耗待机态"
        },
        {
          "key": "D",
          "text": "所有节点的 RS485 收发器会因为压差为 0V 立刻过流发热烧毁"
        }
      ],
      "answer": "A",
      "explanation": "标准 RS485 接收器阈值是 `+200mV` 判 `1`、`-200mV` 判 `0`，中间的 **`-200mV ~ +200mV` 是未定义不确定区**！总线空闲时挂着 120Ω 终端电阻会把 A、B 拉到几乎 `0V`，只要工厂变频器吹过一点电磁干扰，收发器输出 `RO` 就莫名其妙掉一下低电平——UART 立刻以为来了个“起始位 `0`”，疯狂触发接收中断吐出一堆幽灵 `0x00` 和 Framing Error！硬件标准解法：在总线一端给 **A 线上拉到 VCC、B 线下拉到 GND**（失效保护偏置电阻，使空闲压差稳稳高于 `+200mV` 保持逻辑 `1`），或者直接选用内置真失效保护（门限设为 `-200mV ~ -50mV`，0V 稳判为 `1`）的现代 RS485 芯片！"
    },
    {
      "id": "v2-bus-proto-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "自定义协议",
        "Bootloader",
        "粘包拆包",
        "帧结构"
      ],
      "question": "在你的 STM32F407 Bootloader 串口升级协议里，UART 是面向字节流的通道（没有天然的“一包”边界）。为了在有干扰和粘包/断包的串行字节流中可靠切出每一帧完整固件包，标准帧格式设计通常必须包含哪些核心要素？",
      "options": [
        {
          "key": "A",
          "text": "只需直接发送纯固件二进制字节，靠每次 `HAL_UART_Receive` 固定读 64 字节即可永不错位"
        },
        {
          "key": "B",
          "text": "帧头同步魔数（`0xAA 0x55`）+ 命令/序号 + 长度 `len` + 负载 + CRC 校验"
        },
        {
          "key": "C",
          "text": "只在整份 375KB 固件开头放 1 字节帧头，中间不拆包一口气连发 37 秒无需任何分包序号"
        },
        {
          "key": "D",
          "text": "在每包数据末尾加一个 `0x00` 字节充当帧尾结束符，遇到 `0x00` 就认为一帧收完"
        }
      ],
      "answer": "B",
      "explanation": "这套“**帧头 + 序号/命令 + 长度 + 负载 + CRC**”就是你在 Bootloader 串口升级里搭建可靠帧协议的标准骨架！用长度字段 `len` 定界而不是靠特殊结束符（D 错，二进制固件里满大街都是 `0x00` 和 `0xAA 0x55`！），再配合帧序号 `seq` 解决重传去重（万一板端烧好了这一包回的 ACK 在半路丢了，上位机超时重发同一包 `seq`，板端一眼认出是重复 `seq` 直接重回 ACK 而不再重复写 Flash！），最后用 CRC 核验整帧完整性——哪怕负载里碰巧出现假帧头 `0xAA 0x55`，CRC 和状态机也能准确识别并重新滑窗同步！"
    },
    {
      "id": "v2-bus-proto-2",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "自定义协议",
        "超时重传",
        "幂等性",
        "Bootloader"
      ],
      "question": "在你的 Bootloader“逐包 ACK + 超时重传”升级流程中，发生了一次偶发干扰：STM32 板端其实**已经正确收到第 10 包并烧写进 Flash**，但板端发回给 Python 上位机的 `ACK(10)` 在半路上丢失了。上位机等待超时后重新发送了第 10 包数据。为了防止升级失败，板端最稳健的处理逻辑是？",
      "options": [
        {
          "key": "A",
          "text": "板端静默丢弃重复包且不回 ACK，等上位机重试 3 次超时退出后由人工重新插拔串口"
        },
        {
          "key": "B",
          "text": "板端收到重复包后立刻判定通信彻底损坏，整片擦除所有已写好的前 9 包强制从第 1 包重来"
        },
        {
          "key": "C",
          "text": "记录最新包号 `last_seq`，收到重复包跳过写 Flash 直接重回 `ACK(10)` 推进"
        },
        {
          "key": "D",
          "text": "板端不管包号直接把第 10 包再往 Flash 同一地址原样覆写一遍，覆盖完再回 ACK"
        }
      ],
      "answer": "C",
      "explanation": "这道题把分布式/通信协议里的**幂等性（Idempotency）**和 **NOR Flash 物理特性**完美拧在了一起！如果走 D 项对已经编程过的 Flash 地址直接再写一遍，STM32 Flash 控制器（或带 ECC 的 H7/G4 Flash）往往会直接报编程错误 `PGERR`/`PGSERR`！而如果走 A 项干丢不回 ACK，上位机永远等不到 `ACK(10)` 必然超时中断！正确做法正是 C 项：**带序号判重——若 `seq == expected_seq`，烧写 Flash 并递增 `expected_seq` 回 ACK；若 `seq == expected_seq - 1`（上一包 ACK 丢了触发的重传），跳过烧写直接重回 `ACK(seq)`！** 既幂等安全又无缝扛过链路丢包！"
    },
    {
      "id": "v2-bus-proto-3",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "协议解析",
        "状态机",
        "假帧头",
        "粘包"
      ],
      "question": "串口帧解析状态机正在按字节扫描找 2 字节帧头 `0xAA 0x55`。当输入字节流中不小心出现序列 `0xAA, 0xAA, 0x55, ...`（第 1 个 `0xAA` 是噪声，第 2~3 字节才是真帧头 `0xAA 0x55`）时，如果状态机在 `WAIT_H2` 状态收到非 `0x55` 就无脑退回 `WAIT_H1`，会发生什么？正确转移逻辑是？",
      "options": [
        {
          "key": "A",
          "text": "会把第 2 个 `0xAA` 吃掉回 `WAIT_H1` 致漏帧；`WAIT_H2` 收 `0xAA` 应保持不变"
        },
        {
          "key": "B",
          "text": "串口硬件会自动剔除连续两个相同的 `0xAA` 字节，状态机永远不可能收到 `0xAA 0xAA`"
        },
        {
          "key": "C",
          "text": "只要把帧头改成 1 字节 `0xAA` 就能彻底解决所有假帧头错位问题，不需要 2 字节帧头"
        },
        {
          "key": "D",
          "text": "无脑退回 `WAIT_H1` 也能正确匹配上第 2~3 字节的 `0xAA 0x55`，完全不会漏帧"
        }
      ],
      "answer": "A",
      "explanation": "一个写过串口协议解析状态机的人一看就会会心一笑的经典边界 Bug！手走一遍 `0xAA, 0xAA, 0x55`：\n- 收到第 1 个 `0xAA`：`WAIT_H1 → WAIT_H2`；\n- 收到第 2 个 `0xAA`：不是 `0x55`！如果代码傻傻写成 `else state = WAIT_H1;`，就把第 2 个 `0xAA` 消费扔掉了；下一个字节 `0x55` 来的时候状态机在 `WAIT_H1` 等 `0xAA`，整帧直接报废！\n- 只需多加半行：`else if (byte == 0xAA) state = WAIT_H2; else state = WAIT_H1;`——第 2 个 `0xAA` 无缝顶上当新帧头第 1 字节，紧接 `0x55` 精准命中！这就是 KMP 字符串匹配回退思想在嵌入式协议状态机里最落地的实战体现。"
    },
    {
      "id": "v2-bus-cmp-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "通信选型",
        "UART",
        "I2C",
        "SPI",
        "CAN"
      ],
      "question": "对比嵌入式最常用的四种串行总线（UART、I2C、SPI、CAN），关于同步/异步、双工模式与典型速率特性的汇总，完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "I2C 和 SPI 都是无时钟线的异步总线，靠双方预先约定波特率进行采样"
        },
        {
          "key": "B",
          "text": "UART 异步全双工；I2C 同步半双工；SPI 同步全双工（板内最快）；CAN 异步半双工差分（抗干扰最强）"
        },
        {
          "key": "C",
          "text": "I2C 速率远高于 SPI（常达 50MHz 以上），因此高分辨率 TFT 彩屏普遍首选 I2C 刷全屏"
        },
        {
          "key": "D",
          "text": "UART 同步全双工；I2C 异步全双工；SPI 异步半双工；CAN 同步全双工"
        }
      ],
      "answer": "B",
      "explanation": "把四兄弟的本质属性刻成一张速查表：\n- **UART**：无时钟线（异步）、TX/RX 独立（全双工）、点对点（经 RS485 可半双工组网）；\n- **I2C**：有 SCL 时钟（同步）、仅 1 根 SDA 数据线（半双工）、2 线可挂多从机、常规 100k/400kHz（最省引脚，适合 AHT20/BH1750/EEPROM 等低速传感器）；\n- **SPI**：有 SCK 时钟（同步）、MOSI/MISO 独立（全双工）、每多一个从机多 1 根 CS、速率轻松跑 10~50MHz+（适合你的 ST7789 屏幕、SPI Flash、高速 IMU）；\n- **CAN**：无独立时钟线（异步靠位填充重同步）、两线差分（半双工）、强抗干扰多主总线（常规 ≤1Mbps，汽车/工业首选）。"
    },
    {
      "id": "v2-bus-cmp-2",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "通信选型",
        "传感器驱动",
        "系统架构"
      ],
      "question": "现要设计一款便携工业监测仪：STM32 主控板上需接 ① 一颗 240×320 RGB565 彩屏（要求 30fps 流畅刷新）、② 3 颗低速温湿度/气压/光照传感器（引脚紧张）、③ 一条拉出机箱外 80 米远的工业车间数据回传线。最合理的总线选型组合依次是？",
      "options": [
        {
          "key": "A",
          "text": "① SPI（配 DMA） · ② 共用一条 I2C 总线 · ③ RS485 或 CAN"
        },
        {
          "key": "B",
          "text": "① I2C（100kHz） · ② 各自独立 CAN 总线 · ③ 直接拉 80 米 3.3V TTL UART"
        },
        {
          "key": "C",
          "text": "① 1-Wire 单总线 · ② RS232 · ③ 直接拉 80 米 SPI 排线"
        },
        {
          "key": "D",
          "text": "① UART（9600bps） · ② SPI 菊花链 · ③ 直接拉 80 米 I2C 排线"
        }
      ],
      "answer": "A",
      "explanation": "按带宽、引脚数、传输距离与抗干扰四维秒选：① `240×320×16bit×30fps ≈ 36.8 Mbps` 带宽，只有高速 SPI（或 FSMC 并口）配 DMA 能扛得动，I2C 100kHz 刷一帧要十几秒；② 3 颗低速传感器对速率无压力且引脚宝贵，共用 2 根线的 I2C 总线靠 7 位从机地址寻址最省 IO；③ 拉出板外 80 米进车间强干扰环境，单端 I2C/SPI/TTL UART 走过 2 米就衰减面目全非，必须上差分抗干扰的 **RS485** 或 **CAN**！"
    },
    {
      "id": "v2-bus-rstr-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "I2C",
        "7位地址",
        "读写位",
        "HAL库"
      ],
      "question": "翻看某 I2C 传感器数据手册写着“7-bit I2C slave address = `0x38`（如 AHT20）”。在 STM32 HAL 库中调用 `HAL_I2C_Master_Transmit(&hi2c1, DevAddress, ...)` 时，参数 `DevAddress` 应该传入什么值？为什么？",
      "options": [
        {
          "key": "A",
          "text": "写操作传 `0x38`、读操作传 `0x39`，因为最低位本来就是 7 位地址的一部分"
        },
        {
          "key": "B",
          "text": "传 `0x38 << 1`（`0x70`），HAL 要求高 7 位对齐的 8 位地址，低位由硬件填 R/W"
        },
        {
          "key": "C",
          "text": "必须直接传入 `0x38`，若左移 1 位会把地址高位移出截断导致发错从机"
        },
        {
          "key": "D",
          "text": "传入 `0x38 | 0x80`（即 `0xB8`），用最高位 bit7 来区分读还是写操作"
        }
      ],
      "answer": "B",
      "explanation": "I2C 线上发的第一个字节由 **`[7 位从机地址 (bit7~1)] + [1 位 R/W 方向位 (bit0: 0写/1读)]`** 组成。`0x38` 左移 1 位得到写地址 `0x70`、加 1 得到读地址 `0x71`。不同芯片厂/软件库约定不同：**STM32 HAL 库要求传左移后的 8 位形式 `0x38 << 1`**（而 Linux I2C 设备树 `reg = <0x38>` 则要求填**未左移的 7 位地址**！）。以后同时做 STM32 和 Linux 传感器驱动时，一定先看 API 注释确认要 7 位还是 8 位，否则直接 NACK 怀疑人生！"
    },
    {
      "id": "v2-bus-rstr-2",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "I2C",
        "Repeated Start",
        "读寄存器",
        "多主总线"
      ],
      "question": "用 I2C 读取大多数传感器（如 MPU6050、EEPROM）内部指定寄存器数据时，标准时序是：`START → 写从机地址 → 写寄存器号 → Repeated START（不发 STOP）→ 读从机地址 → 读数据 → NACK → STOP`。中间用 **Repeated START** 而不先发 STOP 再发新 START 的核心目的是？",
      "options": [
        {
          "key": "A",
          "text": "Repeated START 可以把 I2C 总线速率瞬间提高 4 倍，从 100kHz 切到 400kHz 读数据"
        },
        {
          "key": "B",
          "text": "因为 I2C 协议禁止在一个函数里发两次 STOP 信号，发 STOP 会导致从机立即断电休眠"
        },
        {
          "key": "C",
          "text": "保持对 I2C 总线的持续占有权不释放，防止多主总线上其他主机在“写完寄存器号”和“开始读”的间隙插队改写从机内部指针"
        },
        {
          "key": "D",
          "text": "不发 STOP 可以省去发送第二次从机地址字节，直接就开始读取寄存器内容"
        }
      ],
      "answer": "C",
      "explanation": "把多主场景想透就秒懂：读某寄存器分两步——先“写”告诉从机“我要把你的内部地址指针拨到 `0x75`”，再“读”把 `0x75` 的内容吐出来。如果第一步结束时发了 `STOP` 释放总线，另一台主机恰好插队进来把从机指针拨到了 `0x3B`，等你再发 `START` 去读时拿回来的就是彻底错乱的寄存器值！使用 **Repeated START（重复起始条件，即不发 STOP 直接在 SCL 高时再次拉低 SDA）**，等于给这两步操作加了总线级“原子事务锁”，牢牢握住控制权直到读完才发 `STOP`！（而且不少传感器的状态机本身就硬性要求必须用 Repeated START 才会返回数据；HAL 库里对应的专用 API 就是 `HAL_I2C_Mem_Read()`。）"
    },
    {
      "id": "v2-bus-qspi-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "QSPI",
        "XIP",
        "外部Flash",
        "带宽"
      ],
      "question": "在需要存放大量 UI 图标/中文字库的进阶 STM32 项目中，常把传统 4 线 SPI Flash 升级为 **QSPI（Quad SPI）**。相比普通 SPI，QSPI 的两大标志性能力是？",
      "options": [
        {
          "key": "A",
          "text": "4 线 `IO0~IO3` 每拍并行收发 4 bit（带宽 ×4），且支持 XIP 内存映射直读 Flash"
        },
        {
          "key": "B",
          "text": "QSPI 外部 Flash 允许 CPU 直接用普通指针赋值为单字节把 `0` 改写为 `1`，彻底无需擦除扇区"
        },
        {
          "key": "C",
          "text": "把 4 根数据线改成全双工差分对，可以直接拉出机箱外 1000 米通信而无需收发器"
        },
        {
          "key": "D",
          "text": "QSPI 不需要片选信号 `CS` 也不需要时钟线 `CLK`，仅靠 4 根数据线异步传输"
        }
      ],
      "answer": "A",
      "explanation": "你在天气时钟里驱动 ST7789 屏幕如果要放几十张彩图或全套矢量中文字库，512KB 片内 Flash 很快捉襟见肘。换上 STM32 带 **QSPI** 外设的型号（如 F7/H7/L4）挂一颗几块钱的 16MB QSPI NOR Flash：① 四线并行收发带宽直接 ×4（配合双倍速率 DTR 甚至 ×8）；② 开启 **Memory-Mapped 内存映射模式**后，这 16MB 外部 Flash 直接映射到 `0x90000000` 地址空间，你在 C 代码里直接 `const uint16_t *img = (const uint16_t *)0x90000000;` 像读片内 `.rodata` 数组甚至直接执行代码（XIP）一样访问它，彻底不用手写繁琐的 SPI 读命令函数！"
    },
    {
      "id": "v2-bus-qspi-2",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "SPI",
        "高速时序",
        "建立保持时间",
        "PCB走线"
      ],
      "question": "把 STM32 的 SPI 时钟推到极高频（如 `42 MHz`）读取高速外设数据时，逻辑分析仪上看着协议命令完全正确，但主机读回来的 MISO 数据字节却整体**错位了 1 个比特**或偶发误码；一降频到 `10 MHz` 立刻全对。最典型的物理时序根因是？",
      "options": [
        {
          "key": "A",
          "text": "高频下 `42 MHz` 超过了 C 语言 `uint8_t` 变量的最大刷新速度，须改成 `uint32_t`"
        },
        {
          "key": "B",
          "text": "42MHz 半周期仅 11.9ns，经走线与从机延迟 `t_v` 后 MISO 不满足采样建立时间"
        },
        {
          "key": "C",
          "text": "STM32 的 GPIO 输出速度配成 `High` 会自动降低 SPI 采样频率导致错位"
        },
        {
          "key": "D",
          "text": "SPI 协议规定超过 10MHz 时必须自动把 8 位字节倒序成 LSB First 传输"
        }
      ],
      "answer": "B",
      "explanation": "把通信协议和数字电路的 **Setup/Hold 时序约束** 完美贯通！算一笔硬账：`42 MHz` 时钟一个完整周期才 `23.8 ns`，半个周期（从主机发出边沿到下一采样沿）只有 **`11.9 ns`**！信号跑出去经过主机引脚输出延迟 + PCB 走线往返延迟 + 从机芯片自身的 `t_v`（时钟到 MISO 有效输出延迟，很多 SPI Flash/传感器的 `t_v` 就有 `7~10 ns`！）+ 主机输入建立时间 `t_su`，总和轻易超过 `11.9 ns`——主机在采样沿一拍下去，MISO 还没翻完呢，采到的还是上一个比特！工程排查三板斧：① 查器件手册 `t_v` 上限并留足时序裕量降频；② 检查 GPIO `OSPEEDR` 是否配了高速档、缩短等长走线并串接 22~33Ω 阻尼电阻；③ 若支持（如 QSPI）开启半周期延迟采样（Sample Shifting）。"
    },
    {
      "id": "v2-bus-term-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "终端电阻",
        "阻抗匹配",
        "CAN",
        "RS485",
        "信号完整性"
      ],
      "question": "在一条挂了 10 个节点、总长 100 米的手拉手（菊花链）CAN 或 RS485 总线上，标准的 **`120 Ω` 终端匹配电阻**应该焊接在什么位置？如果 10 个节点每块板子都焊上了 `120 Ω` 电阻，会出现什么故障？",
      "options": [
        {
          "key": "A",
          "text": "终端电阻应串联在 `CAN_H` 线上用来限流，而不是并联跨接在 `CAN_H` 与 `CAN_L` 之间"
        },
        {
          "key": "B",
          "text": "只需在总线正中间第 5 个节点焊一颗 `120 Ω` 电阻，两端保持开路悬空即可彻底消除反射"
        },
        {
          "key": "C",
          "text": "仅接物理**最远两端**（等效 `60 Ω`）；10 节点全焊并联变 `12 Ω` 过载拉塌摆幅"
        },
        {
          "key": "D",
          "text": "每个节点都必须焊上 `120 Ω` 电阻才能保证每个节点都不产生信号反射，并联阻值越小信号越强"
        }
      ],
      "answer": "C",
      "explanation": "现场调 RS485/CAN 联调时最经典的硬件踩雷！标准双绞线的特征阻抗约为 **`120 Ω`**，高速信号传到总线尽头遇到阻抗突变（开路 ∞）就会像水波撞墙一样反射回来把正常波形冲花，所以在**总线物理最远的两端各并一颗 `120 Ω` 电阻**吸收反射波能量（万用表断电测总线两线间电阻正常应在 **`60 Ω` 左右**！）。但很多模块出厂默认自带 120Ω 电阻，新手把 10 个模块往总线上一挂，10 颗 `120 Ω` 并联瞬间变成 **`12 Ω`**！驱动器拼命吐电流也拉不出 2V 差分压差，发两下芯片烫手还全乱码——所以下次现场调不通 CAN/485，第一件事就是断电拿万用表量两线阻值是不是 ~60Ω！"
    },
    {
      "id": "v2-bus-term-2",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "拓扑结构",
        "手拉手",
        "星形布线",
        "CAN",
        "RS485"
      ],
      "question": "在工业现场布设高速 CAN（500kbps）或 RS485 总线时，规范严禁拉很长的“星形（Star）”分支或过长支线（Stub），而要求尽量采用“手拉手”直线型菊花链布线。最核心的物理原因是？",
      "options": [
        {
          "key": "A",
          "text": "RS485 协议规定节点只能按物理顺序逐跳软件转发报文，星形结构无法转发"
        },
        {
          "key": "B",
          "text": "手拉手布线可以省掉所有节点的 3.3V 电源线，让信号线直接给大功率电机供电"
        },
        {
          "key": "C",
          "text": "过长分支线会在分叉点造成特征阻抗突变与多路回波反射叠加，严重畸变眼图导致高速误码"
        },
        {
          "key": "D",
          "text": "星形布线会违反 CAN 帧格式里的 11 位 ID 编码规则，使硬件过滤器拒绝接收数据"
        }
      ],
      "answer": "C",
      "explanation": "任何未做端接的长分支线（Stub）在高频边沿下都是一条开路传输线，信号冲进支线末端撞墙反射回来，和主干线上的主信号叠在一起形成剧烈振铃和回沟，直接破坏比特采样点（CAN 1Mbps 下规范要求支线长度最好 `< 0.3 米`）。如果现场建筑布局实在绕不开星形拓扑，必须使用专用的 **RS485/CAN 中继器（集线器 Hub）** 在分叉口做信号隔离与再生！"
    },
    {
      "id": "v2-bus-mbus-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "Modbus RTU",
        "帧间隔",
        "UART",
        "工业协议"
      ],
      "question": "工业传感器（温湿度变送器、电表、PLC）最常用的 **Modbus RTU** 协议跑在 RS485/UART 上，但它的报文结构里**既没有固定帧头魔数，也没有固定帧尾结束符**。接收端在标准协议中依靠什么机制判定一帧 Modbus RTU 报文已经结束？",
      "options": [
        {
          "key": "A",
          "text": "依靠 RS485 的 `DE` 引脚电平直接连进从机的外部中断 EXTI 来判断帧尾"
        },
        {
          "key": "B",
          "text": "所有 Modbus RTU 报文长度强制固定为 8 字节，数满 8 字节即自动判帧结束"
        },
        {
          "key": "C",
          "text": "依靠每帧末尾固定的 `\\r\\n` 回车换行符作为唯一结束标记"
        },
        {
          "key": "D",
          "text": "依靠总线上持续超 **3.5 字符时间（T3.5）** 的静默空闲间隔来切分帧边界"
        }
      ],
      "answer": "D",
      "explanation": "Modbus RTU 是工业嵌入式开发绕不开的协议！它用**时间静默（Silent Interval）**定界：帧与帧之间必须至少静默 **3.5 个字符时间（T3.5）**（例如 9600bps 下 1 字符 11 bit 约 1.15ms，T3.5 ≈ 4ms；波特率 >19200bps 时协议直接固定取 `1.75 ms`）。在 STM32 上实现 Modbus RTU 接收特别优雅：要么用 **定时器超时**（每收一字节重置定时器为 T3.5，定时器溢出即一帧收完），要么结合 **UART 空闲中断 IDLE**（静默 1 字符即触发，配合 Modbus 功能码/长度+CRC16 二次校验确认整帧完整）。\n\nC 是 Modbus **ASCII** 模式而不是 RTU 模式；B 错在读回多寄存器响应和写多寄存器帧都是变长的。"
    },
    {
      "id": "v2-bus-mbus-2",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "Modbus RTU",
        "CRC16",
        "字节序",
        "大小端"
      ],
      "question": "你在解析一帧标准 Modbus RTU 报文时，协议里的 16 位寄存器地址和寄存器数据全部采用 **大端序（高字节在前）**，但报文末尾紧跟的 2 字节 **CRC16 校验码** 却有一个极其反直觉、让无数人初次对接就校验失败的字节序规定，它是？",
      "options": [
        {
          "key": "A",
          "text": "Modbus RTU 的 CRC16 必须按 ASCII 十六进制字符拆成 4 个字节发送"
        },
        {
          "key": "B",
          "text": "仅末尾 2 字节 CRC16 规定为**低字节在前（小端）**，与前面大端数据域相反"
        },
        {
          "key": "C",
          "text": "Modbus RTU 的 CRC16 是按位取反后发出的，接收端必须先按位取反再和计算值对比"
        },
        {
          "key": "D",
          "text": "Modbus RTU 的 CRC16 仅校验数据域，不包含开头的从机地址和功能码"
        }
      ],
      "answer": "B",
      "explanation": "实战对接 Modbus 传感器（如 RS485 温湿度/光照变送器）十个人里有九个第一次都会栽在这两个字节上！Modbus RTU 前面所有 16 位字段（起始地址、寄存器数量、寄存器值）清一色都是**大端（高字节在前）**，唯独最后两字节 **`CRC_Lo, CRC_Hi` 协议硬性规定低字节在前、高字节在后**！如果你直接把算出来的 `uint16_t crc` 按大端塞进最后两字节，从机 CRC 校验直接报错干脆不回你！记住这个“前大后小”的奇葩规定，联调直接省半天时间。"
    },
    {
      "id": "v2-bus-usb-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "USB",
        "物理层",
        "枚举",
        "上拉电阻"
      ],
      "question": "把 STM32F407 的 USB 设备（Device）插到电脑 USB 口瞬间，电脑主机（Host）在还没有发任何一条协议数据包之前，是怎么第一时间感知到“有设备插入”并且分辨出它是 **全速（Full Speed 12Mbps）** 还是 **低速（Low Speed 1.5Mbps）** 的？",
      "options": [
        {
          "key": "A",
          "text": "靠 USB 接口里的第 5 根独立检测引脚 `ID` 电压模拟量大小直接区分全速还是低速"
        },
        {
          "key": "B",
          "text": "电脑主机持续不断以 1kHz 频率扫描全部 127 个 USB 地址，等有设备回复 ACK 才发现插入"
        },
        {
          "key": "C",
          "text": "设备用 `1.5 kΩ` 上拉 `D+` 示全速（上拉 `D-` 示低速），主机 `15 kΩ` 下拉检测跳变"
        },
        {
          "key": "D",
          "text": "设备端插入后立刻主动向主机狂发 `0xAA 0x55` 广播帧，主机根据波特率自动测速"
        }
      ],
      "answer": "C",
      "explanation": "USB 是严格的**主机轮询制（Master-Slave，设备绝不能主动发包！D 错）**。插拔检测全靠电阻分压的硬功夫：主机口 `D+` 和 `D-` 各自接了一颗 `15 kΩ` 下拉到地，空插槽时两线都是 `0V`；设备一插进来，STM32 内部（F407 已集成，老 F103 要外焊！）把一颗 `1.5 kΩ` 上拉电阻挂到 **`D+`**（全速 12Mbps）或 **`D-`**（低速 1.5Mbps），瞬间把对应线拉高到 ~3V！主机硬件立刻发现设备插入 → 发出 Reset 复位信号 → 向默认地址 `0` 的端点 `EP0` 发起**枚举（Enumeration）**读取设备描述符、分配唯一地址（1~127）并加载对应驱动（如虚拟串口 CDC 或 HID）。"
    },
    {
      "id": "v2-bus-usb-2",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "USB",
        "传输类型",
        "CDC",
        "HID"
      ],
      "question": "USB 协议定义了 4 种核心传输类型：**控制传输（Control）、中断传输（Interrupt）、批量传输（Bulk）、等时/同步传输（Isochronous）**。关于各自核心特性与典型设备对应，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "中断传输允许 USB 鼠标随时主动向电脑发起硬件中断打断主机，完全无需等待主机轮询"
        },
        {
          "key": "B",
          "text": "等时传输对数据完整性要求最高，每丢一个字节都会触发无限次自动 CRC 重传直到完全正确"
        },
        {
          "key": "C",
          "text": "批量传输占据最高总线优先级，即使在多设备总线拥堵时也能严格保证每 1ms 准时到达"
        },
        {
          "key": "D",
          "text": "控制管枚举、中断靠轮询保低延迟、批量保正确（U盘/CDC）、等时保带宽不重传（音视频）"
        }
      ],
      "answer": "D",
      "explanation": "四类传输对比特别清晰，尤其注意 **A 和 C 两个反直觉名字陷阱**：\n- **Interrupt（中断传输）** 名字带“中断”，但在 USB 物理层里设备**依然不能主动打断主机**！它其实是主机承诺按固定轮询间隔（比如每 1~10ms）主动去问一次鼠标“有没有新位移”，从而保证有界低延迟；\n- **Isochronous（等时传输）** 用于 USB 麦克风/摄像头：音视频迟到半秒比丢一帧更灾难，所以它预留固定带宽、**出错绝不重传**（宁可稍微杂音一下也不卡顿堆积）！\n- **Bulk（批量传输）** 则刚好相反：用总线空闲剩余带宽传（不保证固定延迟），但有完整 CRC + ACK 自动重传，保证 U 盘和 STM32 USB 虚拟串口（CDC）数据一个比特都不错！"
    },
    {
      "id": "v2-bus-flow-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "UART",
        "流控",
        "RTS/CTS",
        "XON/XOFF"
      ],
      "question": "当 STM32 通过高速 UART 与 ESP32/蓝牙模组通信，双方处理速度不匹配容易冲爆接收缓冲时，可以启用串口流控（Flow Control）。关于硬件流控（RTS/CTS）与软件流控（XON/XOFF）的选型边界，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "硬件流控 RTS/CTS 只能在 9600bps 以下低速串口使用，超过 115200bps 会自动失效"
        },
        {
          "key": "B",
          "text": "软件流控 XON/XOFF 响应速度远快于硬件 RTS/CTS，是传输 Bootloader 二进制 `.bin` 固件的首选方案"
        },
        {
          "key": "C",
          "text": "开启硬件流控 RTS/CTS 时，双方只需把本端的 `RTS` 直接连到对端的 `RTS`、`CTS` 连到对端的 `CTS`"
        },
        {
          "key": "D",
          "text": "RTS/CTS 专用硬件线透明支持二进制；XON/XOFF 占 `0x11/0x13` 字节，禁用未转义固件"
        }
      ],
      "answer": "D",
      "explanation": "把二进制流与流控的关系想明白：软件流控是往普通 TX/RX 数据里直接塞 `0x13`（XOFF，停发）和 `0x11`（XON，续发）两个控制字符——传输纯英文文本 AT 指令还勉强能用，一旦用来传你的 375KB Bootloader 二进制 `.bin` 固件，固件指令里随便出现一个字节 **`0x13`**，对端串口驱动当场以为你喊了“停发”，传输直接莫名永久卡死！所以高速二进制流要流控必须上 **硬件 RTS/CTS**（且像 TX↔RX 一样交叉连接：本端 `RTS` 输出接对端 `CTS` 输入，故 C 错！）。"
    },
    {
      "id": "v2-bus-flow-2",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "UART",
        "RTS/CTS",
        "接线",
        "排错"
      ],
      "question": "在启用了硬件流控（RTS/CTS，低电平有效）的 STM32 与 Wi-Fi 模组串口联调时，模组端一切正常但 STM32 调用 `HAL_UART_Transmit()` 后 TX 引脚死活发不出任何一个字节、一直超时。用万用表量了一下 STM32 的 **`CTS`** 引脚电平为 `3.3V`（高电平）。最可能的原因是？",
      "options": [
        {
          "key": "A",
          "text": "对端忙拉高 RTS 或 `CTS` 悬空未拉低，硬件流控判对方未就绪（Clear To Send=假）挂起发送"
        },
        {
          "key": "B",
          "text": "`CTS` 为高电平明确表示允许发送，发不出字节一定是因为 STM32 内部 UART 硬件已损坏"
        },
        {
          "key": "C",
          "text": "启用硬件流控后必须把 `CTS` 接到 5V 电源高电平上，才能触发 STM32 开始输出串口数据"
        },
        {
          "key": "D",
          "text": "UART 的 `CTS` 引脚只控制接收方向缓存，绝对不会阻挡 STM32 自身往 TX 引脚发送字节"
        }
      ],
      "answer": "A",
      "explanation": "记住英文全称和有效电平绝不搞反：**RTS（Request To Send，本端输出：拉低表示“我准备好接收了，你可以发给我”）**、**CTS（Clear To Send，本端输入：读到低电平表示“对方准备好了，我被允许发出去”）**！新手在 CubeMX 里不小心把硬件流控选成了 `RTS/CTS`，但板子上压根没接那两根线，`CTS` 引脚悬空被内部/外部拉成高电平，STM32 硬件就死等 `CTS` 变低，结果一个字节都吐不出来！不接流控线时软件里必须设为 `UART_HWCONTROL_NONE`。"
    },
    {
      "id": "v2-bus-mux-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "I2C",
        "地址冲突",
        "传感器挂载",
        "TCA9548A"
      ],
      "question": "某环境监测项目需要在同一块 STM32 主板上同时采集 **4 颗完全同型号的 AHT20 温湿度传感器**（注意 AHT20 的 7 位 I2C 地址被芯片硬件固定写死为 `0x38`，且没有外部 `ADDR` 地址选择引脚），而主控片内只有 1 组硬件 I2C 可用。最标准、可靠的硬件扩展方案是？",
      "options": [
        {
          "key": "A",
          "text": "加 I2C 多路开关芯片（如 `TCA9548A` 1 分 8），每次先选通通道再读写对应 AHT20"
        },
        {
          "key": "B",
          "text": "把 4 颗传感器的上拉电阻分别焊成 1k、2k、4.7k、10k，主机就能按电压高低自动分辨是哪一颗"
        },
        {
          "key": "C",
          "text": "把 4 颗 AHT20 的 SCL/SDA 直接全部并联在同一条 I2C 总线上，靠软件分时轮询就能各自独立读出"
        },
        {
          "key": "D",
          "text": "通过 I2C 发送一条标准通用指令，永久把其中 3 颗 AHT20 的出厂固定地址改成 `0x39/0x3A/0x3B`"
        }
      ],
      "answer": "A",
      "explanation": "这是传感器应用工程师在多点测温/多路光感项目里的经典实战题！4 颗同地址 `0x38` 的芯片直接并一条总线，主机一喊 `0x70`，4 颗同时回 ACK 并同时往 SDA 吐各自不同的温湿度比特，0 和 1 撞在一起瞬间数据全乱（C 错）。常规三套工程解法按成本排序：① 如果芯片有 `ADDR` 引脚（如 BH1750 拉高/拉低支持 `0x5C` 和 `0x23` 两个地址，SHT30 支持两地址），直接用硬件高低电平甚至用 GPIO 动态片选切换地址；② 像 AHT20 这种彻底无 `ADDR` 脚的，用多组软/硬件 I2C（如共用 1 根 SCL + 4 根独立 SDA）；③ 最优雅省 MCU 引脚的工业标准方案就是加一颗几块钱的 **`TCA9548A` I2C 开关芯片**，1 条 I2C 瞬间安全分出 8 条独立隔离通道！"
    },
    {
      "id": "v2-bus-mux-2",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "I2C",
        "BH1750",
        "ADDR引脚",
        "传感器驱动"
      ],
      "question": "在你的环境监测系统里，光照传感器 **BH1750** 提供了 `ADDR` 地址选择引脚（接低电平 7 位地址为 `0x23`，接高电平为 `0x5C`）。硬件画板时不小心把 `ADDR` 引脚**悬空未接**，结果批量测试发现有的板子能读出光照、有的板子死活 NACK。根本原因是？",
      "options": [
        {
          "key": "A",
          "text": "悬空 `ADDR` 引脚会导致 BH1750 内部 ADC 基准电压翻倍，但 I2C 地址始终固定为 `0x23`"
        },
        {
          "key": "B",
          "text": "BH1750 的 `ADDR` 悬空会自动把芯片切换成 SPI 模式，必须重烧软件驱动"
        },
        {
          "key": "C",
          "text": "`ADDR` 是 BH1750 的主供电引脚，悬空时芯片靠 I2C 上拉电阻寄生供电所以时好时坏"
        },
        {
          "key": "D",
          "text": "`ADDR` 悬空受干扰随机飘高低，部分板子实际地址变成 `0x5C` 而软件只访问 `0x23`"
        }
      ],
      "answer": "D",
      "explanation": "原理图检查的另一条铁律：**任何数字芯片的地址配置脚（`ADDR`/`A0~A2`）、模式选择脚（`BOOT0`/`PS`）、复位脚都绝不允许悬空！** 悬空输入脚的电平完全看老天爷心情（手指靠近摸一下都能翻转），板 A 碰巧偏低识别成 `0x23` 正常，板 B 碰巧偏高识别成 `0x5C` 就一直 NACK！用代码扫一遍 I2C 总线地址 `0x08 ~ 0x77`（经典的 `i2c_scan()` 工具函数），一眼就能抓出地址跑偏到了 `0x5C`！"
    },
    {
      "id": "v2-bus-owir-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "1-Wire",
        "DS18B20",
        "微秒时序",
        "FreeRTOS",
        "临界区"
      ],
      "question": "在 STM32 + FreeRTOS 工程中接入一颗 **1-Wire 单总线**温度传感器（如 DS18B20），单步裸机测试完美正常，但放进多任务 FreeRTOS 里运行后经常读出 `-0.0625℃` 或 CRC 校验失败。最根本的原因与修法是？",
      "options": [
        {
          "key": "A",
          "text": "1-Wire 靠微秒脉宽区分 `0/1`，读写时隙被打断即错位，须对单 bit 读写加短临界区"
        },
        {
          "key": "B",
          "text": "是因为 1-Wire 没有上拉电阻，只要在 FreeRTOS 里把引脚改配成推挽输出就能消除误码"
        },
        {
          "key": "C",
          "text": "FreeRTOS 禁止在同一块芯片上同时使用 1-Wire 协议和 SPI 外设"
        },
        {
          "key": "D",
          "text": "DS18B20 只能在 8MHz 以下主频运行，STM32F407 跑在 168MHz 必须降频后才能读取"
        }
      ],
      "answer": "A",
      "explanation": "1-Wire（单总线）省线到极致——连时钟线都省了，全靠极其苛刻的**微秒级脉宽时序**（例如主机拉低 2μs 释放并在 15μs 内采样决定读到 0 还是 1）！裸机没开复杂中断时软件微秒延时很准；一进 FreeRTOS，正在这 15μs 黄金窗口中间突然切进一个串口/DMA 中断甚至任务切换耽误了 30μs，等回来再采早错过了从机输出窗口，读出来全成 `0xFF`（补码 `-1` 即 `-0.0625℃`）！修法：**把每个单比特读写时隙（耗时仅 ~60μs）包进短临界区关中断**，而在 DS18B20 耗时 750ms 的温度转换等待期间切回 `vTaskDelay(750)` 释放 CPU，绝不在临界区里死等 750ms！（高阶玩家甚至可以用硬件 UART 半双工 115200/9600bps + DMA 模拟 1-Wire，彻底解放 CPU 零关中断！）"
    },
    {
      "id": "v2-bus-lin-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "LIN",
        "车载总线",
        "单主多从",
        "低成本"
      ],
      "question": "在汽车电子（如车窗、雨刷、座椅、氛围灯）中，常把 **LIN 总线** 作为 CAN 总线的低成本下级子网。关于 LIN 总线的核心特征，下列说法准确的是？",
      "options": [
        {
          "key": "A",
          "text": "基于 UART 单线单主多从（≤20kbps），靠 Break+`0x55` 免晶振校波特率"
        },
        {
          "key": "B",
          "text": "LIN 总线要求每个车窗电机从节点都必须焊接高精度外部温补晶振，成本高于 CAN 节点"
        },
        {
          "key": "C",
          "text": "LIN 是高速 10Mbps 双线差分多主仲裁总线，用来替代 CAN 传输发动机与刹车控制信号"
        },
        {
          "key": "D",
          "text": "LIN 总线所有从节点可以随时主动向主机抢占发送紧急报文，无需等待主机下发帧头调度"
        }
      ],
      "answer": "A",
      "explanation": "一句话抓住 LIN（Local Interconnect Network）的存在价值：**极致降本**！车里几十个车窗按键、后视镜、座椅马达没必要每个都配昂贵的 CAN 控制器 + CAN 收发器 + 外部石英晶振。LIN 只用**1 根信号线 + 普通廉价 MCU 自带的 UART**，采用确定性的**单主多从轮询调度**（从机绝不主动抢话，消除冲突），并且主机每帧开头先发 ≥13 位的低电平 `Break` 间隔场 + `0x55`（交替的 `01010101`）同步字节，从机用廉价内部 RC 振荡器一测这几个边沿间距就能实时校准自己的 UART 波特率，连外部晶振都省了！"
    },
    {
      "id": "v2-bus-eth-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "以太网",
        "RMII",
        "MII",
        "MAC",
        "PHY"
      ],
      "question": "STM32F407VET6 片内集成了以太网 **MAC** 控制器，但要插上网线连路由器，板子上还必须外挂一颗 **PHY** 芯片（如 LAN8720A）和网络变压器。关于 MAC 与 PHY 的分工以及 **RMII** 相比 **MII** 接口的核心优势，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "只要选用 RMII 精简接口，就可以直接把 STM32 引脚连到 RJ45 网口，不再需要外挂 PHY 芯片"
        },
        {
          "key": "B",
          "text": "PHY 负责在外部运行完整 TCP/IP 协议栈与 HTTP 解析，MAC 只负责给网线提供 5V 供电"
        },
        {
          "key": "C",
          "text": "MAC 管 L2 帧封装过滤、PHY 管 L1 模拟驱动；RMII 线数较 MII 减半至约 7 根（50MHz 时钟）"
        },
        {
          "key": "D",
          "text": "RMII 接口虽然比 MII 节省了一半引脚，但最高速率被限制在 10Mbps 无法跑百兆以太网"
        }
      ],
      "answer": "C",
      "explanation": "把以太网硬件分层和 OSI 模型严丝合缝对上号：**MAC（Media Access Control）在 MCU 内部干数据链路层（L2）的活**（组帧、CSMA/CD、MAC 地址过滤、硬件 CRC、DMA 搬进 SRAM 给 LwIP 协议栈）；**PHY（Physical Layer）是外部独立芯片干物理层（L1）的模拟活**（曼彻斯特/4B5B 编解码、高速模拟驱动双绞线，这也是为何高密度数字 CMOS 工艺的 MCU 通常不把高压模拟 PHY 集成进来）。因为标准 MII（4 位数据线发+4 位收）太吃 MCU 引脚（~16 根），STM32F407 项目 99% 都用精简版 **RMII（Reduced MII，2 位发+2 位收 + 50MHz 共用时钟，仅需 ~7 根核心信号线）**，照样满速跑 100Mbps 百兆！"
    },
    {
      "id": "v2-bus-lvl-1",
      "category": "通信协议与总线",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "电平转换",
        "I2C",
        "MOS管",
        "单板硬件"
      ],
      "question": "需要将 3.3V 供电的 STM32 与一颗 5V 供电的 I2C 传感器安全互联（实现 **双向** 3.3V ↔ 5V 电平转换）。经典低成本方案是用一颗 N-MOS 管（如 BSS138）加两侧各一颗上拉电阻：栅极 G 接 3.3V、源极 S 接 3.3V 侧 SDA、漏极 D 接 5V 侧 SDA。当 **5V 侧从机把 SDA 拉低到 0V** 时，3.3V 侧是如何被顺利拉低的？",
      "options": [
        {
          "key": "A",
          "text": "该单 MOS 管电路只能实现 3.3V → 5V 单向传输，无法将 5V 侧的低电平传回 3.3V 侧"
        },
        {
          "key": "B",
          "text": "栅极 G 必须接到 5V 而不是 3.3V，否则 3.3V 侧输出高电平时会把 5V 电源拉低到 3.3V"
        },
        {
          "key": "C",
          "text": "先经体二极管把 S 拉到 ~0.7V，使 `V_GS=2.6V>V_th` 触发 MOS 导通，再把 3.3V 侧拉近 0V"
        },
        {
          "key": "D",
          "text": "因为 5V 侧拉低到 0V 时 `V_GS` 为负值，MOS 管彻底截止，3.3V 侧只能靠电阻分压勉强降到 1.65V"
        }
      ],
      "answer": "C",
      "explanation": "飞利浦（NXP）官方应用笔记 AN10441 里的传世经典电路，硬件和驱动面试常拿来考原理！分三种状态看 10 秒就通透：\n1. **两边都释放高电平**：S 极被上拉到 3.3V，`V_GS = 3.3 - 3.3 = 0V`，MOS 管截止，B 极安安静静被上拉到 5V，互不倒灌；\n2. **3.3V 侧拉低（S=0V）**：`V_GS = 3.3 - 0 = 3.3V > V_th`，MOS 管瞬间导通，把 5V 侧 B 极一起拽到 0V；\n3. **5V 侧拉低（B=0V）**：最初 S=3.3V 管子未通，但 **N-MOS 内部自带从 S 指向 B 的寄生体二极管**先正向导通，立刻把 S 极拽下来到 `~0.7V` → 此时 `V_GS = 3.3 - 0.7 = 2.6V > V_th`，MOS 管沟道瞬间完全导通（压降几乎 0V），把 3.3V 侧稳稳拉到 `~0V`！一颗几分钱的小 MOS 管完美实现无方向控制的自动双向电平转换！"
    }
  ]
};