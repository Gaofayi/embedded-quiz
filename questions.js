window.QUESTION_DATA = {
  "meta": {
    "version": "2.1.0",
    "title": "嵌入式/Linux驱动刷题册 v2.1",
    "updatedAt": "2026-12-25",
    "categories": [
      "C语言核心",
      "单片机与STM32/RTOS",
      "通信协议与总线",
      "单板硬件与体系结构",
      "操作系统与并发",
      "Linux应用与驱动入门",
      "网络与Socket基础",
      "数据结构与嵌入式算法",
      "C++核心（嵌软视角）"
    ]
  },
  "categories": [
    "C语言核心",
    "单片机与STM32/RTOS",
    "通信协议与总线",
    "单板硬件与体系结构",
    "操作系统与并发",
    "Linux应用与驱动入门",
    "网络与Socket基础",
    "数据结构与嵌入式算法",
    "C++核心（嵌软视角）"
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
    },
    {
      "id": "v2-hw-pwr-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "开关电源",
        "LDO",
        "电源架构",
        "单板硬件"
      ],
      "question": "在一块 12V 输入、需要给 STM32 内核（3.3V/200mA）、大功率无线模组（5V/1.5A）及高精度模拟前端（3.3V/20mA）供电的单板上，为什么经典电源树往往采用“前级 Buck 开关电源 + 模拟后级 LDO”而不是全板只用 LDO 或只用 Buck？",
      "options": [
        {
          "key": "A",
          "text": "LDO 转换效率高达 98% 且支持升压输出，但只能提供大电流，无法给 20mA 小负载稳定供电"
        },
        {
          "key": "B",
          "text": "Buck 开关电源完全没有输出纹波且成本最低，只是无法从 12V 直接降压到 5V 才需要级联 LDO"
        },
        {
          "key": "C",
          "text": "全板用 LDO 无法将 12V 降压到 3.3V，因为线性稳压器的输入电压不能超过输出电压的两倍"
        },
        {
          "key": "D",
          "text": "Buck 靠高频开关能量转换效率高（85%~95%）但有开关纹波；LDO 纹波极低抑制比高但压差全变热量"
        }
      ],
      "answer": "D",
      "explanation": "算一笔发热量账就彻底明白电源架构选型：如果直接用 LDO 把 `12V` 降到 `3.3V` 并输出 `1A`，LDO 自身功耗是 `(12 - 3.3) × 1A = 8.7W`，效率仅 `27.5%`，一颗 SOT-223 小封装瞬间烫到 200℃ 冒烟烧毁！所以大压差、大电流通路（如 12V→5V、5V→3.3V 给 ESP32 Wi-Fi 射频供电）必须用 **Buck 开关电源**（靠电感电容储能按占空比调压，效率常达 90%）；而给 ADC/传感器模拟轨供电时，Buck 的几十毫伏开关纹波会直接毁掉 12 位 ADC 精度，于是在 5V 后级串一颗小压差、高 PSRR 的 **LDO** 滤净纹波专供模拟轨（发热仅 `(5-3.3)×0.02A = 0.034W`），效率与纯净度两全其美！"
    },
    {
      "id": "v2-hw-pwr-2",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "LDO",
        "压差",
        "效率",
        "计算推演"
      ],
      "question": "某传感器板采用一颗标称最小压差（Dropout Voltage）为 `0.3V` 的 3.3V LDO，由单节锂电池（满电 4.2V、放空 3.0V）供电，负载电流 `100mA`。当电池电量耗到 `3.4V` 时，该 LDO 的输出状态与大致效率分别是？",
      "options": [
        {
          "key": "A",
          "text": "输入输出压差仅剩 0.1V 小于 0.3V，LDO 退出稳压区输出随电池同步跌落；正常稳压时效率约 `Vout/Vin`"
        },
        {
          "key": "B",
          "text": "电池跌破 3.6V 时 LDO 内部效率会立刻降到 0%，必须更换更大容量的输出电容才能维持 3.3V"
        },
        {
          "key": "C",
          "text": "LDO 会自动切入内部升压模式继续死死稳住 3.30V 输出，此时能量转换效率反而跃升至 99%"
        },
        {
          "key": "D",
          "text": "只要输入电压 `3.4V` 仍大于 `3.3V`，LDO 就能保持完美 3.30V 输出且此时几乎不产生任何压降损耗"
        }
      ],
      "answer": "A",
      "explanation": "LDO（Low Dropout Regulator）的核心参数就是 **Dropout 压差 `V_do`**：维持稳压必须满足 `V_in ≥ V_out + V_do`！本题 `3.3V + 0.3V = 3.6V`，一旦电池跌到 `3.4V`，内部调整管早已完全饱和导通再也调不动了，输出只能跟着输入往下掉（`≈ 3.4V - I_load × R_ds(on)`），此时如果系统没开 BOR 或没用 `VREFINT` 校准，ADC 读数就会开始漂移！且忽略静态电流时，LDO 效率恒约 `V_out / V_in`，绝不能升压（单节锂电 4.2V~3.0V 想全程稳出 3.3V，必须选 Buck-Boost 升降压电源）。"
    },
    {
      "id": "v2-hw-pwr-3",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "开关电源",
        "纹波",
        "功率电感",
        "PCB布局"
      ],
      "question": "一块采用 Buck 开关电源的单板，轻载时 3.3V 正常，但一旦 ESP32 联网发射拉出 400mA 峰值电流，3.3V 立刻塌陷触发 STM32 欠压复位，且电感发出滋滋异响。硬件排查最应优先核查哪两项？",
      "options": [
        {
          "key": "A",
          "text": "Buck 芯片反馈分压电阻没有使用千瓦级水泥电阻，导致采样电阻在大电流下熔断"
        },
        {
          "key": "B",
          "text": "STM32 的 `BOOT0` 下拉电阻阻值偏小，在 ESP32 射频发射时把 3.3V 主电源直接短路到了地"
        },
        {
          "key": "C",
          "text": "开关电源输出电容容值太大（如用了 22μF）导致芯片启动瞬间输出电压飙升烧毁 STM32"
        },
        {
          "key": "D",
          "text": "功率电感饱和电流 `I_sat` 选小导致磁芯饱和电感量骤降，以及输入/输出高频热回路走线过长寄生电感过大"
        }
      ],
      "answer": "D",
      "explanation": "这是硬件带载联调里极其典型的翻车现场！功率电感有个要命参数叫 **饱和电流 `I_sat`**——一旦峰值电流超过 `I_sat`，磁芯饱和，电感量瞬间暴跌几乎变成一根导线，电流疯狂尖峰冲触发芯片过流保护打嗝重启（人耳听到的就是滋滋/哒哒啸叫！），输出电压直接塌陷！同时 Buck 的开关热回路（输入电容→上下管→电感→地回流）面积必须画得极小且反馈走线远离电感/SW 噪声节点，否则噪声灌进 FB 脚直接震荡失效。"
    },
    {
      "id": "v2-hw-pdn-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "去耦电容",
        "PDN",
        "电源完整性",
        "高频滤波"
      ],
      "question": "翻看 STM32F407VET6 硬件设计指南，几乎每一对 `VDD/VSS` 电源引脚旁边都要求紧贴摆放一颗 `0.1 μF（100 nF）` 陶瓷电容，同时电源入口再放一颗 `10 μF` 大电容。为什么不能省事只放一颗 `10 μF` 大电容代替所有 `0.1 μF` 电容？",
      "options": [
        {
          "key": "A",
          "text": "因为 10 μF 电容耐压值只有 1.2V 无法承受 3.3V，必须串联 0.1 μF 电容分担一半的直流电压"
        },
        {
          "key": "B",
          "text": "因为 0.1 μF 电容负责把直流 3.3V 转换成高频交流电，供给 STM32 内部 PLL 锁相环起振"
        },
        {
          "key": "C",
          "text": "大电容寄生电感 ESL 大、自谐振频率低，高频呈感性失灵；小容量陶瓷电容 ESL 小专供高频瞬态电流"
        },
        {
          "key": "D",
          "text": "两颗电容并联只是为了把总容量精准凑成 10.1 μF，满足 STM32 硬件手册规定的精确容值下限"
        }
      ],
      "answer": "C",
      "explanation": "理解实际电容的 **RLC 串联模型（容值 C + 等效串联电阻 ESR + 等效串联电感 ESL）**，就彻底看透单板 PDN（电源分配网络）的本质！在高频下（比如 STM32 168MHz 门电路纳秒级翻转拉电流），决定阻抗的不再是容量而是感抗 `2πfL`！大容量电解/大封装钽电容 ESL 很大，刚到几 MHz 就过了自谐振频率（SRF）变成“电感”彻底拦不住高频毛刺；小封装（0402/0603）`0.1 μF` / `10 nF` MLCC 陶瓷电容 ESL 极小，能在几十到上百 MHz 频段充当芯片脚边的“超快微型蓄水池”，把高频回流死死锁在最小环路里！"
    },
    {
      "id": "v2-hw-pdn-2",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "去耦电容",
        "PCB布局",
        "回流路径",
        "电源完整性"
      ],
      "question": "硬件画 STM32 单板 PCB 时，把给芯片 `VDD` 脚配的 `0.1 μF` 去耦电容随手摆在了离芯片 3 厘米外的电源插座旁边，心想“反正都在同一根 3.3V 铜线上连通着，摆哪儿都一样”。这种做法会引发什么问题？",
      "options": [
        {
          "key": "A",
          "text": "只要 3.3V 电源走线宽度超过 20mil 并避免 90 度拐角，放远 3cm 的高频滤波效果完全一致"
        },
        {
          "key": "B",
          "text": "长走线引入数十 nH 寄生电感，高速瞬态拉流时产生显著 L·di/dt 压降，使高频去耦失效"
        },
        {
          "key": "C",
          "text": "电容距芯片过远会改变片内电源域参考时钟，导致高频下 Flash 读出指令周期发生错位"
        },
        {
          "key": "D",
          "text": "3cm 细铜线的直流压降高达 1.5V 以上，会导致芯片引脚静态供电电压直接跌出工作范围"
        }
      ],
      "answer": "B",
      "explanation": "记住这个核心物理公式：**`ΔV = L × (di / dt)`**！现代高速 MCU 内部成千上万个晶体管在 1 纳秒内同时翻转，`di/dt` 极其惊人；普通 PCB 走线每毫米就有约 `1 nH` 寄生电感，3 厘米走线来回就是几十纳亨——高频瞬态电流一冲过去，电容哪怕再好也被这段走线电感挡在了外面，芯片引脚局部瞬间跌出几百毫伏尖峰，轻则 ADC 噪点狂飞、偶发死机重启，重则 EMI 辐射超标过不了认证！所以规则铁打不动：**去耦电容紧贴电源引脚摆放，先经电容焊盘再进芯片引脚，地过孔就近打在电容地端**。"
    },
    {
      "id": "v2-hw-pdn-3",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "磁珠",
        "电感",
        "模拟电源",
        "滤波"
      ],
      "question": "在单板 `VDD`（数字 3.3V）与 `VDDA`（模拟 3.3V）之间，常串联一颗 **铁氧体磁珠（Ferrite Bead，如 600Ω@100MHz）** 并配合 `VDDA` 侧去耦电容隔离高频数字噪声。关于磁珠与普通功率电感在滤波原理上的核心区别，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "磁珠低频直流电阻极低，高频主要呈阻性将噪声转为热量耗散；电感主靠储能反射且易谐振"
        },
        {
          "key": "B",
          "text": "磁珠在开关频率下损耗极小，用于 Buck 电源主储能电感位置时效率高于普通功率电感"
        },
        {
          "key": "C",
          "text": "磁珠标称 600Ω@100MHz 表示它在直流 0Hz 下同样呈现 600Ω 电阻，会带来极大直流压降"
        },
        {
          "key": "D",
          "text": "磁珠具备隔直通交特性，只允许交流信号通过而阻断直流，因此不能串联在 3.3V 电源通路"
        }
      ],
      "answer": "A",
      "explanation": "磁珠是单板 EMI 和模拟/数字电源隔离的常客！它的魔力在于阻抗随频率变化：在直流 `0 Hz` 时直流电阻 DCR 极小（通常仅 `0.1 ~ 0.5 Ω`，C 错），3.3V 直流几乎无压降畅通无阻；一到几十~几百 MHz 的数字高频噪声区，磁珠的等效电阻分量 `R` 飙升到几百欧姆，直接把高频噪声**吸收转化成微量热量耗散掉**（而不是像纯电感那样把能量弹来弹去还容易和旁路电容形成 LC 尖峰谐振放大噪声！）。当然正因高频耗能发热，磁珠绝不能用来替代 Buck 开关电源的储能功率电感（B 错）。"
    },
    {
      "id": "v2-hw-pull-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "上拉电阻",
        "下拉电阻",
        "功耗",
        "上升沿"
      ],
      "question": "在设计按键检测或 I2C 总线的外部上拉电阻阻值时，硬件工程师总是在“阻值大一点”和“阻值小一点”之间做折中权衡。以下对阻值偏大与偏小各自副作用的概括，完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "阻值过大时拉低灌电流骤增易烧毁 IO 引脚；阻值过小时几乎不耗电但上升沿极慢"
        },
        {
          "key": "B",
          "text": "阻值只决定高电平的稳态电压幅值高低，对信号边沿爬升速度和拉低功耗均无影响"
        },
        {
          "key": "C",
          "text": "阻值越小驱动能力越强，因此低功耗按键电路也应优先选 100Ω 上拉以防误触发"
        },
        {
          "key": "D",
          "text": "阻值过大则上升沿拖缓、抗干扰弱；阻值过小则拉低灌电流大、功耗高且低电平抬升"
        }
      ],
      "answer": "D",
      "explanation": "牢记这道黄金权衡公式：`I_sink = VDD / R_pullup`（拉低时的灌电流）和 `τ = R_pullup × C_bus`（释放时的上升时间常数）。\n- **普通低速按键 / 复位脚 / 模式配置脚**：对上升沿毫无要求，最怕按着费电，常用 **`10 kΩ ~ 100 kΩ`**（3.3V 下按下仅耗 `33 ~ 330 μA`）；\n- **高速开漏总线（I2C 100k/400kHz）**：必须保证快速爬升且不能超芯片灌电流上限（标准 I2C 规范最大灌电流 `3 mA`），3.3V 下常用 **`2.2 kΩ ~ 4.7 kΩ`**！"
    },
    {
      "id": "v2-hw-pull-2",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "强上拉",
        "弱上拉",
        "低功耗",
        "引脚状态"
      ],
      "question": "一块电池供电设备有一个外部传感器，平时常闭（输出低电平 `0V` 持续占 99% 的时间），触发告警时才释放开漏引脚变高。若误给该引脚配了 `1 kΩ` 强外部上拉到 3.3V，仅这一颗电阻在平时就会白白产生多少静态漏电流？",
      "options": [
        {
          "key": "A",
          "text": "为 0 mA，因引脚拉低时处于导通接地状态，上拉电阻两端无压差不消耗电流"
        },
        {
          "key": "B",
          "text": "约 3.3 mA，会迅速耗干微安级待机电池，常低信号应换大阻值上拉或按需供电"
        },
        {
          "key": "C",
          "text": "约 33 mA，远超常规 IO 灌电流上限，会立即触发 MCU 过流保护进入关机"
        },
        {
          "key": "D",
          "text": "约 3.3 μA，对千毫安时级锂电池的待机续航几乎无影响，无需修改上拉阻值"
        }
      ],
      "answer": "B",
      "explanation": "欧姆定律一算吓一跳：`I = 3.3V / 1000Ω = 3.3 mA`！你辛辛苦苦写 FreeRTOS Tickless + Stop 模式把 STM32 压到了 `20 μA`，结果板子上一颗常低信号的 `1 kΩ` 上拉电阻每时每刻都在偷偷流走 `3300 μA`（比整颗 MCU 功耗高 **165 倍**！），1000mAh 电池十来天就放空！做低功耗产品排查静态电流，第一步就是把万用表串进供电口，逐个查有没有“外设拉低撞上强上拉”或“MCU 输出高撞上外部下拉”的冤枉通路！"
    },
    {
      "id": "v2-hw-pull-3",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "开漏",
        "线与",
        "多告警汇总",
        "硬件设计"
      ],
      "question": "单板上有 3 颗独立监控芯片（电源欠压、过温保护、看门狗告警），每个芯片都有一个低电平有效的开漏告警输出脚 `INT#`。硬件工程师将这 3 根 `INT#` 直接短接在一起，经一颗公共 `10 kΩ` 上拉电阻接到 STM32 的单个外部中断脚。这种设计的原理与效果是？",
      "options": [
        {
          "key": "A",
          "text": "只有推挽输出才能直接并联汇总告警，开漏输出短接在一起无法有效拉低电平"
        },
        {
          "key": "B",
          "text": "利用开漏“线与”特性，任一芯片拉低即可触发中断且互不短路，大幅节省引脚"
        },
        {
          "key": "C",
          "text": "只有 3 颗监控芯片同时告警并共同拉低总线时，MCU 外部中断引脚才会被拉低"
        },
        {
          "key": "D",
          "text": "多颗芯片输出脚直接短接会造成高低电平对顶短路烧毁，必须各自独立接 MCU"
        }
      ],
      "answer": "B",
      "explanation": "开漏输出“线与（Wired-AND）”在单板设计中的经典省脚神技！3 颗监控芯片全正常时都高阻释放，上拉把公共中断线稳稳拉在 3.3V；**只要任意 1 颗拉低 `0V`**，整根线瞬间拉低触发 STM32 下降沿中断（另外两颗处于高阻态，绝不冲突短路），STM32 进中断后再通过 I2C 逐个查是谁报的警即可！"
    },
    {
      "id": "v2-hw-mos-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "MOS管",
        "三极管",
        "续流二极管",
        "感性负载"
      ],
      "question": "用 STM32 的 GPIO 通过一颗低边 N-MOS 管去开关驱动一个 12V 继电器线圈（或直流有刷电机/蜂鸣器）。硬件必须在继电器线圈两端**反向并联一颗续流二极管**（阴极接 12V、阳极接 MOS 漏极），如果漏焊了这颗二极管，会在什么瞬间烧毁 MOS 管？",
      "options": [
        {
          "key": "A",
          "text": "GPIO 输出 0 突然关断 MOS 管的瞬间，线圈电流不能突变产生高压反电动势击穿漏源极"
        },
        {
          "key": "B",
          "text": "GPIO 输出 1 刚导通 MOS 管的瞬间，12V 电源大电流经线圈倒灌进栅极直接烧毁 MCU"
        },
        {
          "key": "C",
          "text": "继电器长期吸合的稳态阶段，缺少续流路径会导致线圈持续短路并拖垮 12V 主电源"
        },
        {
          "key": "D",
          "text": "仅在 12V 外部电源正负极意外接反的瞬间起保护作用，正常开关通断过程不会损坏管子"
        }
      ],
      "answer": "A",
      "explanation": "电磁感应定律 **`V = -L × (di / dt)`** 的经典实战血案！继电器线圈本质是一颗大电感，导通吸合时存了大量磁场能量；一旦 STM32 把 N-MOS 突然关断，电流在纳秒内被迫跌到 0，`di/dt` 趋近无穷大，线圈立刻憋出一个高达几十甚至上百伏的反向高压尖峰直接怼在 MOS 管漏极上，瞬间把 30V 耐压的 MOS 管雪崩击穿，甚至辐射强电磁脉冲把旁边的 STM32 直接打复位！反并一颗**续流二极管（Flyback Diode）**后，关断瞬间线圈感应电流顺着二极管形成闭环回路缓缓消耗掉，把漏极尖峰稳稳钳位在 `12V + 0.7V` 安全线内！"
    },
    {
      "id": "v2-hw-mos-2",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "MOS管",
        "Vgs",
        "电平驱动",
        "硬件选型"
      ],
      "question": "用 3.3V STM32 GPIO 直接驱动一颗 N-MOS 管做 5V 负载的低边开关（S 极接地、G 极接 GPIO）。选型时发现某 MOS 管手册标明 `V_GS(th) = 2.0V ~ 4.0V`（并在 `V_GS = 10V` 下标称 `R_DS(on) = 15mΩ`），结果焊到板上驱动 1A 负载时 MOS 管严重发烫且负载电压掉了一半。最根本的选型错误是？",
      "options": [
        {
          "key": "A",
          "text": "栅极未并联 100Ω 下拉电阻将 3.3V 分压至 1V，导致栅源过压触发内部限流保护"
        },
        {
          "key": "B",
          "text": "N-MOS 管物理上不适合接在负载与地之间做低边开关，必须接在 5V 电源高边才能完全导通"
        },
        {
          "key": "C",
          "text": "V_GS(th) 仅是微弱开启阈值，3.3V 无法使其充分导通落在线性区发热，应换逻辑电平 MOS"
        },
        {
          "key": "D",
          "text": "MOS 管属于电流驱动型器件，STM32 引脚驱动能力不足以在稳态下持续提供大电流给栅极"
        }
      ],
      "answer": "C",
      "explanation": "新手看 MOS 管 datasheet 排名第一的选型血坑：以为只要 `3.3V > V_GS(th)` 就能完美导通！错！`V_GS(th)` 仅仅是漏极刚流过 `250 μA` 微弱电流的“刚开口阈值”，3.3V 驱动一颗 `V_GS = 10V` 才完全导通的标准管，它实际卡在**半导通的可变电阻区**，`R_DS(on)` 高达几欧姆，1A 电流一过直接烫冒烟！用 3.3V 单片机直驱开关，必须盯死手册的 **`R_DS(on)` 测试条件**——明确写着 `@ V_GS = 2.5V` 或 `V_GS = 3.3V` 下导通电阻几十毫欧的 **Logic-Level 逻辑电平 MOS 管**（如 AO3400），并且别忘在栅极加一颗 `10k~100kΩ` 下拉电阻防 MCU 复位悬空误导通！\n\nD 错把电压驱动型的 MOS 管和电流驱动型的三极管 BJT 搞混了。"
    },
    {
      "id": "v2-hw-mos-3",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "三极管",
        "MOS管",
        "高边开关",
        "电源门控"
      ],
      "question": "在低功耗传感板里，想用 STM32 的 3.3V GPIO 控制一颗开关管，把整个 3.3V 传感器模组的供电（高边 VCC）在休眠时彻底断掉。相比 N-MOS 管，为什么高边电源开关通常优先选用 **P-MOS 管**（S 极接 3.3V 输入、D 极接传感器 VCC、G 极经上拉接 GPIO）？",
      "options": [
        {
          "key": "A",
          "text": "N-MOS 只能传导负向电流，放在 3.3V 正电源高边通路上时内部体二极管会永久反偏截止"
        },
        {
          "key": "B",
          "text": "同尺寸下 P-MOS 的导通电阻天生远小于 N-MOS，且高边接入时更容易承受大浪涌冲击"
        },
        {
          "key": "C",
          "text": "P-MOS 无需外接 G-S 上拉电阻，即使 MCU 休眠时 GPIO 进入浮空态也能自动截止绝不漏电"
        },
        {
          "key": "D",
          "text": "P-MOS 栅极拉低即满足 V_GS=-3.3V 饱和导通；N-MOS 做高边则需栅压高于 3.3V 驱动"
        }
      ],
      "answer": "D",
      "explanation": "把高边/低边开关的口诀记死：**低边接地选 N-MOS（高电平开），高边接电源选 P-MOS（低电平开）**！原因很简单：N-MOS 要完全导通必须让 `V_G` 比 `V_S` 高出好几伏；若把 N-MOS 放在 3.3V 高边，导通后 `V_S` 跟着升到 3.3V，那 `V_G` 就得飙到 `6V~8V` 才行，3.3V 的 STM32 GPIO 根本推不动！换成 **P-MOS**（S 极固定在 3.3V），GPIO 拉低 `0V` 时 `V_GS = -3.3V` 稳稳饱和导通，GPIO 拉高 `3.3V`（或高阻靠 G-S 间 100kΩ 上拉到 3.3V）时 `V_GS = 0V` 干净关断！这就是低功耗板子给 AHT20/ESP32 做电源门控断电的标准电路。"
    },
    {
      "id": "v2-hw-cac-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "Cache",
        "局部性原理",
        "写直达",
        "写回"
      ],
      "question": "关于 CPU 高速缓存（Cache）的 **Write-Through（写直达）** 与 **Write-Back（写回）** 两种写策略对比，下列说法准确的是？",
      "options": [
        {
          "key": "A",
          "text": "启用写回策略后硬件会自动保证缓存与物理主存完全一致，DMA 外设收发数据前后无需做缓存维护"
        },
        {
          "key": "B",
          "text": "写直达同步更新主存但总线流量大；写回仅先写 Cache 标脏延迟刷回，性能高但易致 DMA 不一致"
        },
        {
          "key": "C",
          "text": "写直达策略会长期保留脏数据不回写主存，极易导致缓存与内存数据不一致，难以用于嵌入式"
        },
        {
          "key": "D",
          "text": "写回策略每次写操作都会同步阻塞等待主存写入完成，安全性虽高但写性能远低于写直达模式"
        }
      ],
      "answer": "B",
      "explanation": "Cache 之所以快，全靠程序的**时间局部性**（刚用过的数据很快再用）和**空间局部性**（相邻地址很快被连续访问，所以 Cache 一次按 32B/64B 整行搬运）。而在写策略上，**Write-Back** 把频繁修改的局部变量/循环计数器全留在高速 Cache 里消化掉，极大节省了慢速内存总线带宽——但也正因为“脏数据滞留在 Cache 里还没回写内存”，才会出现前面在 C/单片机模块反复考过的 **DMA TX 前必须 Cache Clean** 的一致性大题！知识全连成网了！"
    },
    {
      "id": "v2-hw-cac-2",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "Cache",
        "局部性",
        "二维数组",
        "性能优化"
      ],
      "question": "在带 Cache 的处理器（如 Cortex-M7/Cortex-A 或 PC）上遍历一个 `1024 × 1024` 的 `int a[1024][1024]` 二维数组求和。对比写法一（外层行 `i`、内层列 `j` 访问 `a[i][j]`）与写法二（外层列 `j`、内层行 `i` 访问 `a[i][j]`），性能差异及根本原因是？",
      "options": [
        {
          "key": "A",
          "text": "写法一更慢：C 二维数组默认按列主序排布，按行遍历会频繁跨越内存页并触发大量 TLB 与缓存缺失"
        },
        {
          "key": "B",
          "text": "写法一更快：C 数组按行主序存储，按行遍历顺着 Cache Line 命中率高；按列则每步跨 4KB 频发缺失"
        },
        {
          "key": "C",
          "text": "写法二更快：按列步进访问更容易触发硬件预取器，把整列数组元素提前装入片内指令缓存 I-Cache"
        },
        {
          "key": "D",
          "text": "两者耗时基本一致：总加法与访存次数同为 1024^2 次，开启编译优化后在带 Cache 的 CPU 上无差异"
        }
      ],
      "answer": "B",
      "explanation": "同样的 `O(N^2)` 算法复杂度，真实运行速度能差出 **5 ~ 15 倍**！原因就在空间局部性与 Cache Line：C 语言二维数组按**行主序**连续平铺，读取 `a[i][0]` 时，CPU 顺手把紧挨着的 `a[i][0..15]`（整条 64 字节 Cache Line）一次性拉进 L1 Cache，接下来的 15 次访问 `a[i][1..15]` 全部 100% L1 命中（仅 ~1ns）！而写法二按列跳着读 `a[0][j] → a[1][j]`，相邻两次访问内存相距 `1024 × 4 = 4096` 字节，每次都跨出 Cache Line 甚至跨出 4KB 内存页，几乎次次 Cache Miss + TLB Miss 去等慢速 DRAM！"
    },
    {
      "id": "v2-hw-cac-3",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "Cache",
        "MMU",
        "CPU协同",
        "地址翻译"
      ],
      "question": "在带 MMU 和 Cache 的嵌入式 Linux 处理器（如 Cortex-A7/A53）上，当 CPU 核发出一条读内存指令时，CPU 核、MMU（含 TLB）、Cache、物理主存（DDR）的协同工作关系，描述正确的是？",
      "options": [
        {
          "key": "A",
          "text": "Cache 挂接在外部 DDR 控制器之后，只有当 DDR 触发缺页中断时 CPU 才会转而检索片内 Cache"
        },
        {
          "key": "B",
          "text": "CPU 直接把虚拟地址发往外部 DDR，由内存颗粒内部控制器完成地址翻译后再将数据回填进片内 Cache"
        },
        {
          "key": "C",
          "text": "MMU 仅在进程调用 malloc 申请内存时执行一次映射，常规 LDR/STR 访存指令不再经过 MMU 与 TLB"
        },
        {
          "key": "D",
          "text": "CPU 发虚拟地址经 MMU/TLB 译为物理地址，再查 Cache，命中直返，未命中则从 DDR 整行载入"
        }
      ],
      "answer": "D",
      "explanation": "这是 200 页 PDF《硬件篇》里的经典大题！理顺这条黄金数据通路，嵌入式硬件体系和 Linux 内存管理就全部打通了：\n`CPU 核（发虚拟地址 VA） ──▶ MMU / TLB（VA → 物理地址 PA + 读写权限检查） ──▶ L1/L2 Cache（查 Tag 是否命中；现代核常采用 VIPT 并行提速） ──▶ 未命中则走总线访问 DDR 物理主存（整条 Cache Line 拉回）`。\n如果没有 **TLB（页表快表缓存）**，每次访存都要先去 DDR 查多级页表，速度直接掉几倍；而如果连页表里都没映射物理页，MMU 就抛出**缺页异常（Page Fault）**交给 Linux 内核分配物理页！"
    },
    {
      "id": "v2-hw-arc-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "哈佛结构",
        "冯诺依曼",
        "Cortex-M",
        "总线"
      ],
      "question": "对比经典 **冯·诺依曼结构** 与 **哈佛结构**，以及 ARM Cortex-M3/M4（如 STM32F407）实际采用的改进型哈佛结构，下列说法最准确的是？",
      "options": [
        {
          "key": "A",
          "text": "哈佛结构分离指令与数据总线可并行取指访数；Cortex-M 具独立 I/D 总线但共享统一 4GB 编址"
        },
        {
          "key": "B",
          "text": "冯·诺依曼结构将指令总线与数据总线物理分离，因此同主频下取指和访数吞吐率天然高于哈佛结构"
        },
        {
          "key": "C",
          "text": "Cortex-M4 因采用哈佛架构隔离取指通路，物理上严禁 CPU 从片内 SRAM 区域取出并执行机器指令"
        },
        {
          "key": "D",
          "text": "Cortex-M 属改进型哈佛架构，故 Flash 指令区与 SRAM 数据区地址彼此重叠，均从 0x00000000 编址"
        }
      ],
      "answer": "A",
      "explanation": "传统冯·诺依曼只有一根公共总线，CPU 取指令和读数据只能轮流排队（冯·诺依曼瓶颈）；纯哈佛结构把指令和数据的存储空间与总线彻底分开；而 **ARM Cortex-M3/M4（改进型哈佛架构）** 取两者精华：**硬件上分出独立的 `I-Code`（取指总线）、`D-Code`（常量数据总线）和 `System`（SRAM/外设总线）实现并行吞吐，但在程序员眼里的地址空间却是统一的线性 4GB 平面**（Flash 在 `0x08000000`、SRAM 在 `0x20000000`、外设在 `0x40000000`，互不重叠，也能通过 System 总线把代码搬进 SRAM 执行！）。"
    },
    {
      "id": "v2-hw-arc-2",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "统一编址",
        "MMIO",
        "独立编址",
        "外设寄存器"
      ],
      "question": "为什么在 STM32（ARM 架构）上写 C 代码操作 GPIO 或 UART 外设，直接用普通指针解引用 `*(volatile uint32_t *)0x40020014 = 1;` 就能控制引脚，而不需要像早期 x86 那样使用专门的 `IN` / `OUT` I/O 指令？",
      "options": [
        {
          "key": "A",
          "text": "0x40020014 属于片内 Flash 配置区地址，直接解引用写入即可永久改写 GPIO 引脚电平状态"
        },
        {
          "key": "B",
          "text": "STM32 片内并无独立硬件外设寄存器，所有外设状态实质是运行期由启动代码在 SRAM 中模拟的变量"
        },
        {
          "key": "C",
          "text": "ARM 采用统一编址（MMIO），外设寄存器映射进内存地址空间，用普通 LDR/STR 指令即可读写"
        },
        {
          "key": "D",
          "text": "ARM 同样采用独立编址（PMIO），只是编译器会自动把 volatile 指针赋值翻译成专用 IN/OUT 指令"
        }
      ],
      "answer": "C",
      "explanation": "这就是 **MMIO（Memory-Mapped I/O，统一编址）** vs **PMIO（Port-Mapped I/O，独立编址）** 的核心差异！x86 保留了独立编址的 64KB 端口空间需要专用 `IN/OUT` 指令；而 ARM / RISC-V 全线采用简洁的 **MMIO 统一编址**——把 `0x40000000 ~ 0x5FFFFFFF` 这一大片地址划给片上外设寄存器，CPU 统一用同一套 `LDR/STR` 指令读写，总线译码器一看地址落在 `0x40020000` 区间就自动路由给 `GPIOA` 外设硬件！这也正是 C 语言结构体映射寄存器（`GPIOA->BSRR`）和 Linux 驱动 `ioremap()` 得以成立的底层基石。"
    },
    {
      "id": "v2-hw-arc-3",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "RISC",
        "CISC",
        "ARM",
        "Load-Store"
      ],
      "question": "对比 **RISC（精简指令集，如 ARM / RISC-V）** 与 **CISC（复杂指令集，如 x86）** 架构的核心设计哲学，下列说法准确的是？",
      "options": [
        {
          "key": "A",
          "text": "RISC 为精简晶体管数量与动态功耗，物理上取消了多级指令流水线和条件分支跳转指令"
        },
        {
          "key": "B",
          "text": "CISC 处理器内部通用寄存器数量通常远多于 RISC，且架构严格禁止算术指令直接读写主存"
        },
        {
          "key": "C",
          "text": "RISC 属 Load/Store 架构且指令定长规整；CISC 指令变长且允许算术指令直接操作内存"
        },
        {
          "key": "D",
          "text": "RISC 单条指令语义高度复杂，通常可直接用一条硬件指令完成字符串拷贝或矩阵乘加运算"
        }
      ],
      "answer": "C",
      "explanation": "把 RISC 的 **Load/Store 架构** 和我们前面在 C 语言里讲过的 `g_rx_cnt++` 非原子坑串起来：正因为 ARM 是典型的 RISC（Load/Store）架构，ALU 算术单元只能对通用寄存器 `R0~R12` 做加减，**不能像 x86 那样一条 `ADD [mem], 1` 直接改内存**，所以 C 语言里的 `g_rx_cnt++` 必然拆成 `LDR → ADD → STR` 三条独立指令！也正因指令规整简洁、晶体管消耗少、功耗极低，ARM 和 RISC-V 统治了嵌入式和移动芯片领域。"
    },
    {
      "id": "v2-hw-pip-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "流水线",
        "Pipeline",
        "分支冒险",
        "CPU原理"
      ],
      "question": "Cortex-M3/M4 采用经典的 **3 级流水线（取指 Fetch → 译码 Decode → 执行 Execute）**。流水线能显著提高指令吞吐率，但遇到条件跳转（如 `if/else` 分支预测失败）时会立刻损失性能，根本原因是？",
      "options": [
        {
          "key": "A",
          "text": "遇到条件跳转时内核会将三级流水线降级为单周期非流水模式，直到退出函数才重新启用"
        },
        {
          "key": "B",
          "text": "条件分支命中跳转目标前，CPU 必须先把片内全部 SRAM 数据与写缓冲刷新一遍才能继续"
        },
        {
          "key": "C",
          "text": "跳转改变 PC 时，流水线内已预取的后续顺序指令作废须冲刷重取，导致周期空泡停顿"
        },
        {
          "key": "D",
          "text": "三级流水线的取指、译码与执行硬件不能并行重叠，每执行一条跳转指令都需强制等满 3 拍"
        }
      ],
      "answer": "C",
      "explanation": "把流水线想象成汽车装配厂的 3 道工位（取指、译码、执行）：理想状态下每个时钟周期都能下线 1 条指令（吞吐率 ×3，虽然单条指令总耗时仍为 3 拍！）。但如果遇到条件分支跳去了别处（**控制冒险**），刚才已经顺着老路拉进装配线的下两条指令全白干了，必须整条清空重拉（Pipeline Flush）！这就是为什么高速嵌入式热循环里要尽量减少不可预测的随机 `if` 分支（甚至用位运算或查表替代）、以及 Linux 内核为什么提供了 `likely()`/`unlikely()` 宏帮编译器把高频路径排在顺序直通方向上！"
    },
    {
      "id": "v2-hw-pip-2",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "流水线",
        "数据冒险",
        "转发",
        "Bypass"
      ],
      "question": "在流水线处理器中，连续执行两条存在写后读（RAW）依赖的指令：\n```asm\nADD R1, R2, R3   ; 第 1 条：算完结果写回 R1\nSUB R4, R1, #1   ; 第 2 条：立刻就要用 R1 的新值\n```\n如果不采取硬件优化，第 2 条指令必须停顿等待第 1 条写回寄存器堆。现代流水线 CPU 解决这类**数据冒险（Data Hazard）**最常用的硬件技术是？",
      "options": [
        {
          "key": "A",
          "text": "将 R1 的中间结果自动暂存进片外 Flash 缓冲寄存器，延迟若干毫秒后再通知后续指令读取"
        },
        {
          "key": "B",
          "text": "数据前递/旁路（Forwarding）：把第 1 条 ALU 结果直连送给第 2 条输入端，免等写回"
        },
        {
          "key": "C",
          "text": "硬件自动丢弃存在写后读依赖的第 2 条 SUB 指令，跳过执行直接取指运行后续第 3 条指令"
        },
        {
          "key": "D",
          "text": "先让第 2 条指令使用 R1 更新前的旧值继续运算，待当前函数执行完毕后再由硬件统一回溯修正"
        }
      ],
      "answer": "B",
      "explanation": "记住流水线三大冒险及对应解法（硬件篇高频面试题）：\n- **结构冒险**（抢同一硬件资源，如指令和数据抢单总线）→ 哈佛结构分开 I-Bus/D-Bus；\n- **数据冒险**（下条指令急着要上条指令还没写回寄存器的结果）→ **硬件数据前递（Forwarding/Bypass）** + Load-Use 时编译器指令重排；\n- **控制冒险**（分支跳转打断顺序取指）→ 分支预测（Branch Prediction）+ 减少分支。"
    },
    {
      "id": "v2-hw-pip-3",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "内存屏障",
        "DMB",
        "DSB",
        "ISB",
        "流水线"
      ],
      "question": "在 STM32 Bootloader 重设 `SCB->VTOR`、修改 `MPU` 配置或改变 `CONTROL` 特权级后，CMSIS 标准代码里紧跟着常写两条指令 `__DSB(); __ISB();`。这两条 ARM 内存/指令屏障的作用分别是？",
      "options": [
        {
          "key": "A",
          "text": "`DSB` 确保之前所有内存/寄存器写入彻底完成落盘；`ISB` 冲刷清空 CPU 指令流水线，强制后续指令按最新系统配置重新取指译码"
        },
        {
          "key": "B",
          "text": "`DSB` 清空片内所有 SRAM 数据，`ISB` 把内部 Flash 恢复为出厂空白状态"
        },
        {
          "key": "C",
          "text": "`DSB` 和 `ISB` 是空延时指令，仅仅用于给外部传感器提供 10 微秒的软件延时"
        },
        {
          "key": "D",
          "text": "`DSB` 用于关闭全局外设中断，`ISB` 用于重新打开全局外设中断，等价于 `__disable_irq/__enable_irq`"
        }
      ],
      "answer": "A",
      "explanation": "把流水线、写缓冲和系统配置彻底贯通！由于 CPU 有写缓冲（Write Buffer）和预取流水线，当你执行完 `SCB->VTOR = 0x08010000` 或 `MPU->CTRL = ENABLE` 时，这条写操作可能还憋在写缓冲里没生效，而流水线已经把下面两条指令按**旧的 MPU 权限/旧配置**提前取进来译码了！ARM 提供三把精准屏障：\n- **`DMB`**（数据内存屏障）：只保证前后的内存访问不越界乱序；\n- **`DSB`**（数据同步屏障）：更狠，直接停住 CPU 直到前面所有内存/写缓冲操作 100% 物理落盘；\n- **`ISB`**（指令同步屏障）：清空整条指令流水线，确保后续每条指令都按最新的 `VTOR`/`MPU`/`CONTROL`/`CPACR`（如刚打开 FPU！）重新取指执行！"
    },
    {
      "id": "v2-hw-tim-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "建立时间",
        "保持时间",
        "数字时序",
        "触发器"
      ],
      "question": "在同步数字电路和高速外设总线（如 SPI/FSMC/SDRAM）数据手册中，时序图反复标注 **建立时间（Setup Time, `t_su`）** 与 **保持时间（Hold Time, `t_h`）**。它们的严格定义分别是？",
      "options": [
        {
          "key": "A",
          "text": "t_su 是时钟有效沿之后数据开始允许翻转的最短时间；t_h 是时钟有效沿之前须提前稳定的时间"
        },
        {
          "key": "B",
          "text": "t_su 与 t_h 之和允许超过单个时钟周期，两者超标只会略微增加动态功耗而不影响采样结果"
        },
        {
          "key": "C",
          "text": "t_su 是芯片上电后电源爬升到 3.3V 稳态所需时间；t_h 是掉电后去耦电容维持供电的最短时间"
        },
        {
          "key": "D",
          "text": "t_su 是时钟有效沿之前数据须提前稳定的最短时间；t_h 是时钟有效沿之后须继续保持稳定的最短时间"
        }
      ],
      "answer": "D",
      "explanation": "把 D 触发器采样想象成给跑步运动员拍清晰抓拍照：快门按下（时钟有效沿）**之前**至少 `t_su` 秒人必须先站定别动，快门按下**之后**至少 `t_h` 秒人还得稳住别立刻跑开，否则拍出来的照片就是糊的（触发器进入既非 0 又非 1 的**亚稳态**！）。如果系统出现 **Setup 违例**，软件可以通过**降低时钟频率（拉长周期）**来救回来（就像上一模块 42MHz SPI 错位降到 10MHz 就好了！）；但如果是 **Hold 违例**（数据变太快了），**降频是救不了的**，必须靠硬件增加走线/缓冲延迟或调相位解决！"
    },
    {
      "id": "v2-hw-tim-2",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "亚稳态",
        "跨时钟域",
        "CDC",
        "两级触发器"
      ],
      "question": "当一个外部异步信号（比如人工按下的机械按键、或来自另一颗独立晶振芯片的脉冲）不满足主时钟的建立/保持时间直接送进数字逻辑时，触发器输出可能长时间卡在 `0` 和 `1` 之间的不确定电平，这就是 **亚稳态（Metastability）**。数字硬件处理单比特异步输入（如 STM32 外部引脚进内部总线）最经典的防亚稳态同步结构是？",
      "options": [
        {
          "key": "A",
          "text": "将系统主频提高一个数量级以缩短时钟周期，高频下触发器不再出现建立保持时间违例"
        },
        {
          "key": "B",
          "text": "在输入端串联一颗 10MΩ 限流电阻将所有边沿滤平，防止异步跳变触发内部采样电路"
        },
        {
          "key": "C",
          "text": "串接两级（或三级）D 触发器打拍同步，大幅降低亚稳态传入后续组合逻辑的概率"
        },
        {
          "key": "D",
          "text": "用软件连续两次读取未同步的组合引脚电平并做比对，即可从物理上彻底消除亚稳态"
        }
      ],
      "answer": "C",
      "explanation": "单比特异步跨时钟域（CDC）的黄金铁律就是**“打两拍（2-FF Synchronizer）”**：第一级触发器采样异步信号时万一踩雷进了亚稳态，给它一整拍时钟周期的时间大概率能自己跌稳回 `0` 或 `1`，然后第二级触发器在下一个时钟沿就能采到一个干干净净的确定电平送给内部逻辑（把平均无故障时间 MTBF 从几秒拉升到几万年！）。注意**打两拍只适合单比特慢变控制信号**；如果是**多比特数据总线**跨时钟域，各比特延迟不同各自打两拍会拼出根本不存在的错值，必须用 **格雷码（每次只变 1 bit）** 或 **异步 FIFO**！"
    },
    {
      "id": "v2-hw-tim-3",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "时钟偏斜",
        "时序违例",
        "Setup",
        "Hold"
      ],
      "question": "在高速数字接口调试中，遇到 **建立时间（Setup）违例** 与 **保持时间（Hold）违例** 时，关于“通过软件把总线时钟频率降低一半”能否解决问题的判断，完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "降频可同时解决 Setup 和 Hold 违例，只要时钟放得足够慢所有时序违例都会自然消除"
        },
        {
          "key": "B",
          "text": "降频拉长时钟周期可解决 Setup 违例；Hold 违例与周期长度无关，降频无法解决"
        },
        {
          "key": "C",
          "text": "Setup 与 Hold 违例均与时钟频率无关，仅取决于接口供电电压及外部上拉电阻阻值"
        },
        {
          "key": "D",
          "text": "降频仅对 Hold 违例有效，若要修复 Setup 违例则必须把总线时钟频率适当提高一倍"
        }
      ],
      "answer": "B",
      "explanation": "极其经典的华为单板硬件/FPGA/高速接口笔试高频辨析题！看公式一眼通透：\n- **Setup 约束**：`T_clk ≥ T_co + T_comb + T_su - T_skew`（左边有周期 **`T_clk`**！所以把时钟降频、拉大 `T_clk` 立刻就能满足！）；\n- **Hold 约束**：`T_co + T_comb ≥ T_h + T_skew`（公式里**压根没有 `T_clk`**！Hold 考验的是当前沿刚采完，下一拍的新数据别太早冲过来把旧数据冲掉，跟周期多长毫无关系，降到 1Hz 照样违例！）。"
    },
    {
      "id": "v2-hw-ram-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "SRAM",
        "DRAM",
        "DDR",
        "存储器"
      ],
      "question": "对比单片机片内常用的 **SRAM** 与嵌入式 Linux 单板外挂的 **DRAM / DDR**，关于底层物理结构、刷新需求与典型用途的对比，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "DDR4 颗粒上电后可直接当片内 SRAM 访问，Bootloader 阶段无需初始化 DDR 控制器及校准时序"
        },
        {
          "key": "B",
          "text": "DRAM 断电后依靠电容电荷可长久保存数据，而 SRAM 必须每 64ms 周期刷新充电防丢失"
        },
        {
          "key": "C",
          "text": "SRAM 单位容量成本远低于 DDR，因此嵌入式 Linux 单板和手机普遍采用纯 SRAM 当大内存"
        },
        {
          "key": "D",
          "text": "SRAM 用锁存器、高速免刷新但贵且容量小；DRAM 用单管电容、高密度但需定期刷新"
        }
      ],
      "answer": "D",
      "explanation": "抓住物理结构就能秒推全部特性：\n- **SRAM（静态 RAM）**：靠 6 个晶体管组成双稳态触发器存 1 bit，只要不断电稳如磐石、**无需刷新**、速度极快，但占硅片面积大又贵，专门做 CPU 的 **L1/L2 Cache** 和 **STM32 片内 SRAM**；\n- **DRAM / DDR（动态 RAM）**：仅靠 **1 个晶体管 + 1 颗微型电容** 存 1 bit，面积小几十倍、便宜大容量（几百 MB 到几十 GB），但电容会漏电，所以必须由内存控制器每隔几十毫秒定期**刷新（Refresh）**充电，而且上电后必须由 **Bootloader/U-Boot 先初始化 DDR 控制器和校准时序**才能访问（A 错）！"
    },
    {
      "id": "v2-hw-ram-2",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "NOR Flash",
        "NAND Flash",
        "eMMC",
        "XIP"
      ],
      "question": "对比嵌入式系统常见的 **NOR Flash** 与 **NAND Flash / eMMC**，下列关于 XIP（片内就地执行）、读写粒度和坏块管理的差异，完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "NOR Flash 的块擦除与大文件顺序写入速度远快于 NAND，因此手机存储和固态硬盘全用 NOR"
        },
        {
          "key": "B",
          "text": "eMMC 仅给裸 NAND 换了贴片封装且不含主控，仍需 MCU 软件自行实现坏块管理与磨损均衡"
        },
        {
          "key": "C",
          "text": "NAND Flash 具备独立并行地址与数据总线，CPU 可跳过 DDR 直接在 NAND 上原地取指跑内核"
        },
        {
          "key": "D",
          "text": "NOR 支持字节读与 XIP、无坏块但容量小；NAND 按页写块擦、不支持直接 XIP 且需坏块管理"
        }
      ],
      "answer": "D",
      "explanation": "把你熟悉的 STM32 片内 Flash（就是 NOR Flash！）和 Linux 嵌入式大存储（NAND / eMMC）彻底串起来：\n- **NOR Flash**：地址线和数据线独立，读起来像 RAM 一样快且支持 **XIP（eXecute In Place）**，STM32 上电直接从 `0x08000000` 取指执行靠的就是 NOR 特性，但擦除慢、单价贵，多用于存几百 KB~几十 MB 固件和 Bootloader；\n- **裸 NAND Flash**：性价比极高，但按页（2KB/4KB）读、按块（128KB/256KB）擦，不支持 XIP，出厂就带坏块且易比特翻转，必须软件跑 **ECC 纠错 + 坏块管理 + 磨损均衡**；\n- **eMMC（B 错）**：聪明地把 **NAND 颗粒 + 专用主控芯片** 封装在一起，主控自动帮你全包了坏块管理、ECC 和磨损均衡，对外暴露标准块设备接口，极大简化嵌入式 Linux 驱动开发！"
    },
    {
      "id": "v2-hw-diff-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "差分信号",
        "共模干扰",
        "阻抗匹配",
        "单板硬件"
      ],
      "question": "为什么高速接口（USB 2.0、Ethernet、MIPI）和长距离抗干扰总线（CAN、RS485）普遍放弃单端信号，转而采用两根线极性相反的 **差分信号（Differential Signaling）** 传输？",
      "options": [
        {
          "key": "A",
          "text": "差分接口依靠数十伏高压摆幅压制外界干扰，因此在长距离工业现场对地线参考毫无要求"
        },
        {
          "key": "B",
          "text": "差分总线把同一字节拆成两路并行传输，分别直连 CPU 与内存从而使有效波特率直接翻倍"
        },
        {
          "key": "C",
          "text": "差分对天然具备强抗干扰能力，PCB 布线无需控制特征阻抗与等长，长度差十几厘米也无妨"
        },
        {
          "key": "D",
          "text": "双线感应同相共模噪声可在接收端相减抵消，且两线电流反向使磁场互消、大幅降低 EMI"
        }
      ],
      "answer": "D",
      "explanation": "差分信号的物理优雅之处在于**攻守兼备**：\n1. **极强抗干扰（守）**：外界干扰耦合到紧紧挨着（紧耦合、等长等距）的一对差分线上，两根线同时抬升 `+ΔV`，接收端差分放大器只看差值 `(V+ + ΔV) - (V- + ΔV) = V+ - V-`，`ΔV` 瞬间灰飞烟灭！而且不依赖远端地电位是否漂移；\n2. **极低辐射（攻）**：两根线电流方向相反，产生的电磁场在空间相互抵消，EMI 辐射大幅降低；\n3. **PCB 布线约束（C 错）**：高速差分对必须严格遵守**等长（防相位错位变共模噪声）、等距（维持如 USB `90Ω` / 以太网 `100Ω` / CAN `120Ω` 差分特征阻抗）**！"
    },
    {
      "id": "v2-hw-diff-2",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "差分阻抗",
        "等长布线",
        "USB",
        "PCB设计"
      ],
      "question": "在画一块带 USB Full Speed / High Speed（差分特征阻抗规范 `90 Ω`）的 STM32 单板 PCB 时，硬件工程师特别给 `D+` 和 `D-` 做了“蛇形绕线等长”并且保证下方有完整地平面参考层。关于差分线绕等长与完整地平面的作用，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "等长防止 D+/D- 时延错位破坏眼图与产生共模辐射；完整地平面保障最短回流与阻抗连续"
        },
        {
          "key": "B",
          "text": "为削弱对地寄生电容干扰，必须把 D+ 与 D- 走线正下方的地平面铜皮彻底挖空镂空处理"
        },
        {
          "key": "C",
          "text": "蛇形等长走线可等效为片上微带天线结构，在传输数据的同时顺带增强单板无线射频信号"
        },
        {
          "key": "D",
          "text": "蛇形绕线旨在增加铜箔直流电阻，将 USB 5V 供电电压精准分压衰减为 3.3V 给收发器供电"
        }
      ],
      "answer": "A",
      "explanation": "如果 `D+` 比 `D-` 短了一截，翻转边沿到达接收端的时间错开（Intra-pair Skew），两线加起来不再恒定，瞬间把原本相互抵消的差模信号转化成了疯狂辐射的共模天线！而下方跨过分割槽/挖空地平面（B 错）会让高速返回电流被迫绕远路，瞬间拉大回流环路面积并导致特征阻抗跳变引发严重信号反射！"
    },
    {
      "id": "v2-hw-pll-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "晶振",
        "起振电容",
        "PLL",
        "时钟电路"
      ],
      "question": "STM32 单板上焊接一颗 `8 MHz` 无源石英晶振（HSE）时，旁边总是紧挨着两颗十几到二十皮法（如 `18~22 pF`）的匹配电容接地。如果这两颗负载电容容值严重选错（比如误焊成 `0.1 μF`），板子上电最直接的表现是？",
      "options": [
        {
          "key": "A",
          "text": "无源晶振无法起振或严重频偏，导致 HAL_RCC_OscConfig 等待 HSERDY 标志超时失败"
        },
        {
          "key": "B",
          "text": "8MHz 主晶振在过载容值下会自动降频至 32.768kHz，并被内部电路自动切换为 RTC 低速时钟"
        },
        {
          "key": "C",
          "text": "负载电容大幅增大后振荡频率会自动十倍频至 80MHz，使 STM32 不经 PLL 即直接超频运行"
        },
        {
          "key": "D",
          "text": "两颗匹配电容仅起电源去耦与对称美观作用，误焊 0.1μF 或干脆空焊均不影响 HSE 正常起振"
        }
      ],
      "answer": "A",
      "explanation": "无源晶振（Crystal）自身没有放大器，靠 MCU 内部的反相放大器（皮尔斯振荡电路）和外部两颗匹配电容 `C1/C2`（再叠加 PCB 杂散电容 `C_s`）共同构成谐振网络，满足晶振手册标称的负载电容 `C_L = (C1 × C2)/(C1 + C2) + C_s` 才能在标称频点精准起振！如果手滑焊成 `0.1 μF`（大了 5000 倍），高频信号直接被对地短路，晶振彻底哑火不起振，代码死在等 `RCC_CR_HSERDY` 超时里！注意顺便区分**有源晶振（Oscillator）**与**无源晶振（Crystal）**：有源晶振自带供电和起振电路，通常 4 脚、接 `OSC_IN` 单脚即出干净方波（`OSC_OUT` 悬空，软件配 HSE Bypass 模式），贵一点但绝不会有起振烦恼。"
    },
    {
      "id": "v2-hw-pll-2",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "PLL",
        "锁相环",
        "倍频",
        "时钟抖动"
      ],
      "question": "为什么 STM32F407 不直接在板子上焊一颗 `168 MHz` 的超高频外部晶振直驱 CPU，而是焊一颗便宜的 `8 MHz` 外部晶振，进片内再靠 **PLL（锁相环）** 倍频到 `168 MHz`？",
      "options": [
        {
          "key": "A",
          "text": "石英晶体物理谐振上限不超过 10MHz，业内无法制造出频率高于 10MHz 的外部石英晶振"
        },
        {
          "key": "B",
          "text": "片内 PLL 锁相环能彻底滤除一切相位抖动（Jitter），输出比外部基频晶振更纯净百倍的时钟"
        },
        {
          "key": "C",
          "text": "STM32 外部时钟引脚在 168MHz 高频下无法承受 3.3V 电平摆幅，必须降到 8MHz 才免击穿"
        },
        {
          "key": "D",
          "text": "超高频晶振昂贵难起振且 PCB 辐射强；低频晶振配片内 PLL 省成本、低 EMI 且可灵活分频"
        }
      ],
      "answer": "D",
      "explanation": "单板时钟架构的经典面试问答！把 168MHz 高频大摆幅时钟直接铺在 PCB 板上，电磁辐射测试（EMC）直接挂掉，而且高基频石英晶体极脆极贵；把廉价稳健的 `8 MHz`（或 `25 MHz`）送进芯片内部，由片内 **PLL（鉴相器 + 环路滤波器 + 压控振荡器 VCO + 分频反馈闭环）** 锁相倍频，一举输出 `168 MHz` 给内核、`48 MHz` 给 USB/SDIO！注意 **B 选项是个隐蔽干扰**：PLL 倍频在放大频率的同时**会略微放大相位抖动（Jitter）**，并不会比基频石英晶振更低抖动。"
    },
    {
      "id": "v2-hw-amp-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "运放",
        "电压跟随器",
        "ADC前端",
        "阻抗匹配"
      ],
      "question": "在传感器模拟信号进入 STM32 ADC 引脚之前，常放一级由运算放大器组成的 **电压跟随器**（输出直接连回反相输入端 `-`，信号接同相输入端 `+`），它的电压放大倍数只有 `1` 倍（根本不放大电压）。为什么还要多花钱加这颗运放？",
      "options": [
        {
          "key": "A",
          "text": "利用高输入阻抗、低输出阻抗做缓冲隔离，防 ADC 采样电容吸流拉塌高内阻信号"
        },
        {
          "key": "B",
          "text": "电压跟随器内置 12 位数字滤波逻辑，可直接将模拟电压转为数字量并通过 I2C 传给 MCU"
        },
        {
          "key": "C",
          "text": "可将 0~10V 工业传感器模拟电压自动线性衰减压缩成 0~3.3V，避免烧毁 ADC 引脚"
        },
        {
          "key": "D",
          "text": "STM32 片内 ADC 仅支持采集负电压，电压跟随器可将正极性信号无损反相成负电压"
        }
      ],
      "answer": "A",
      "explanation": "直接回扣模块 2 里那个“两颗 1MΩ 分压测电池电压导致 STM32 ADC 读数严重偏低”的坑！电压跟随器虽然电压增益 `A_v = 1`，但它的**电流/功率缓冲能力极大**：输入端几乎不吸电流（MΩ~GΩ 级阻抗，绝不拖累高阻传感器或分压网络），输出端阻抗仅几欧姆（轻轻松松在纳秒内给 ADC 内部采样保持电容瞬间充饱电！）。这就是“增益为 1 却价值千金”的阻抗隔离缓冲级！"
    },
    {
      "id": "v2-hw-amp-2",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "RC滤波",
        "抗混叠",
        "奈奎斯特",
        "ADC"
      ],
      "question": "用 STM32 ADC 以 **`1 kHz`** 采样率采集一个缓变的工业传感器信号，但在现场混入了 `1.2 kHz` 的强高频电机干扰噪声，前端却没加硬件低通滤波器。根据**奈奎斯特采样定理**，ADC 采进单片机后会发生什么无法靠后期软件彻底分离的现象？",
      "options": [
        {
          "key": "A",
          "text": "欠采样混叠只会使整个波形的直流偏置电压整体抬高 1.2V，并不会改变原始信号的频率成分"
        },
        {
          "key": "B",
          "text": "高于 1 kHz 采样率的 1.2 kHz 噪声会被 12 位 ADC 硬件自动忽略归零，不会出现在采样值中"
        },
        {
          "key": "C",
          "text": "1.2 kHz 噪声会混叠折叠成 200 Hz 假信号混入通带，须在 ADC 前端加硬件 RC 抗混叠滤波"
        },
        {
          "key": "D",
          "text": "采样进软件后只需做一级 500 Hz 数字低通滤波，即可将混叠进来的 1.2 kHz 噪声彻底剔除"
        }
      ],
      "answer": "C",
      "explanation": "记住信号处理与硬件采集的一条铁律：**混叠（Aliasing）一旦在采样瞬间发生，高频噪声就已经“伪装”成了真正的低频信号（`1200 Hz - 1000 Hz = 200 Hz`），进了软件之后神仙算法也分不出它到底是真 200Hz 还是假混叠（D 错）！** 所以采样率 `f_s` 必须严格大于信号最高有效频率的 2 倍（工程常取 5~10 倍），并且**必须在 ADC 模拟输入前端放置硬件 RC 低通抗混叠滤波器**，在采样前先把高于 `f_s / 2` 的高频噪声砍掉！"
    },
    {
      "id": "v2-hw-esd-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "ESD",
        "TVS",
        "防静电",
        "防反接"
      ],
      "question": "一块裸露在外的桌面天气时钟或环境监测仪，USB 电源口、按键和外部传感器接口在冬天干燥环境下经常被人手静电打死机甚至烧毁芯片。在接口入口处紧贴连接器并联 **TVS（瞬态电压抑制二极管）** 的核心防护机理是？",
      "options": [
        {
          "key": "A",
          "text": "常态高阻不影响信号；遇高压静电浪涌瞬间雪崩导通泄流到地，并将端口电压钳位在安全值"
        },
        {
          "key": "B",
          "text": "必须摆放在远离外部连接器、紧贴主电源稳压芯片引脚的位置，才能最大程度吸收接口浪涌"
        },
        {
          "key": "C",
          "text": "主要串联在接口电源正极上用来吸收低频开关纹波、稳定供电，与瞬态静电防护并无直接关系"
        },
        {
          "key": "D",
          "text": "类似一次性快熔保险丝，遭遇静电冲击瞬间即永久熔断切断线路，触发后必须手工更换新管"
        }
      ],
      "answer": "A",
      "explanation": "区分三类单板保护器件的分工：\n- **TVS / ESD 管（并联，紧贴外部接口！）**：皮秒/纳秒级超快响应，专抓瞬态高压静电浪涌钳位泄地，浪涌过去自动恢复高阻可反复使用（高速 USB/CAN 接口注意选**低结电容 `< 1 pF`** 的专用 ESD 管，防结电容太大把高速眼图拉塌！）；\n- **自恢复保险丝 PTC（串联）**：专防持续过流/短路烧板（毫秒~秒级响应，太慢拦不住静电）；\n- **防反接保护**：低成本串肖特基二极管（有 0.3~0.5V 压降损耗），大电流高效率则用 **P-MOS 管防反接电路**（几乎零压降）！"
    },
    {
      "id": "v2-hw-esd-2",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "防反接",
        "PMOS",
        "肖特基二极管",
        "电源保护"
      ],
      "question": "给一块 12V/2A 工业传感器板做电源防反接保护，对比“正极串联肖特基二极管”与“利用一颗 P-MOS 管实现防反接（正常接电时靠体二极管先导通再拉通沟道，反接时 `V_GS ≥ 0` 彻底截止）”，P-MOS 方案的核心优势是？",
      "options": [
        {
          "key": "A",
          "text": "正极串联肖特基二极管在电源接反时会因正向击穿直接短路炸裂，根本无法实现防反接保护"
        },
        {
          "key": "B",
          "text": "P-MOS 方案无需额外栅极稳压管保护，即使输入升至 36V 也绝不会超过普通管 V_GS 耐压"
        },
        {
          "key": "C",
          "text": "正常导通压降仅 I×R_DS(on)（几十毫伏），发热量极低，避免了二极管 1W 功耗压损"
        },
        {
          "key": "D",
          "text": "P-MOS 防反接电路在输入电源接反时能自动将 -12V 逆变为 +12V，使单板照常开机运行"
        }
      ],
      "answer": "C",
      "explanation": "算一下效率与热损耗就知道为什么大电流板子全换 P-MOS 防反接了：2A 电流过一颗 0.5V 压降的肖特基二极管，白白丢掉 `0.5V × 2A = 1W` 热量；换成一颗 `R_DS(on) = 20 mΩ` 的 P-MOS，压降仅 `0.04V`、发热仅 `0.08W`（整整省 12 倍发热！）。注意 **B 选项藏着一个经典硬件细节**：普通 P-MOS 栅源最大耐压 `V_GS(max)` 通常只有 ±12V~±20V，如果单板是 24V 供电，必须在 P-MOS 的 G-S 之间并联一颗 **10V~12V 稳压管（Zener）** + 限流电阻保护栅极不被 24V 击穿！"
    },
    {
      "id": "v2-hw-si-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "串扰",
        "3W原则",
        "回流地平面",
        "信号完整性"
      ],
      "question": "在 PCB 布局布线时，为了抑制相邻两条高速平行信号线（例如 SPI 时钟线 `SCK` 与旁边敏感模拟/复位线）之间的电磁 **串扰（Crosstalk）**，最核心的物理抑制措施是？",
      "options": [
        {
          "key": "A",
          "text": "遵循 3W 原则拉大间距、缩短平行长度，并紧邻完整参考地平面束缚电磁场"
        },
        {
          "key": "B",
          "text": "将高速时钟走线正下方的所有参考地平面铜皮挖空镂空，彻底切断容性耦合路径"
        },
        {
          "key": "C",
          "text": "让高速时钟与敏感线紧贴并行走线十余厘米，利用双线紧耦合互相屏蔽外部干扰"
        },
        {
          "key": "D",
          "text": "将时钟引脚驱动强度调到最大、边沿变得越陡峭，信号抗扰度越高且串扰越小"
        }
      ],
      "answer": "A",
      "explanation": "串扰来源于相邻导线的**互容（电场耦合）**和**互感（磁场耦合）**。走线离完整地平面越近、两线中心距越大（3W 原则：线中心距 ≥ 3 倍线宽可压掉约 70% 串扰），电场磁力线就乖乖扎进下方地平面而不往隔壁邻居身上乱窜！特别提醒 **D 选项是经典直觉陷阱**：数字信号的干扰频谱能量取决于**上升沿/下降沿的陡峭度（`dv/dt`、`di/dt`）**而不是仅仅看时钟频率！如果普通 1MHz IO 你在 STM32 `GPIO->OSPEEDR` 里盲目配成 `Very High Speed`（边沿陡到 1ns），它产生的串扰和 EMI 辐射照样堪比百兆高频信号，所以 **GPIO 驱动速度够用就好，别盲目全开最高档**（或者高速时钟源端串一颗 22~33Ω 阻尼电阻磨缓过冲）！"
    },
    {
      "id": "v2-hw-si-2",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "阻抗匹配",
        "源端串联端接",
        "振铃",
        "SPI"
      ],
      "question": "用示波器观察 STM32 输出的 `24 MHz` SPI 时钟线 `SCK` 波形，发现上升沿和下降沿存在剧烈的过冲（冲到 4.5V）和下冲振铃（跌到 -0.8V），偶尔引发从机误采样。软件外加硬件最经济有效的消除振铃做法是？",
      "options": [
        {
          "key": "A",
          "text": "将 STM32 供电电压直接降到 1.8V，就能确保 3.3V 从机端彻底消除过冲振铃"
        },
        {
          "key": "B",
          "text": "靠近发送端引脚串联 22~33Ω 源端匹配电阻，吸收反射并适度缓和过陡边沿"
        },
        {
          "key": "C",
          "text": "将 SCK 走线故意绕长成 30 厘米螺旋线，靠铜箔直流电阻自然消耗掉过冲能量"
        },
        {
          "key": "D",
          "text": "在 SCK 线上并联一颗 100 μF 大电解电容到地，把所有高频振铃毛刺彻底压平"
        }
      ],
      "answer": "B",
      "explanation": "点对点单向高速信号（SPI 的 SCK/MOSI、SDIO、RMII 时钟）出现振铃过冲，硬件上第一神技就是**源端串联端接（Series Termination）**：在发送端引脚出门紧贴着串一颗 `22~33 Ω` 小电阻，使 `发送端输出阻抗 (~20Ω) + 串联电阻 (~30Ω) ≈ 50Ω` 精准匹配 PCB 走线特征阻抗！反射波跑回发送端时能量直接被串联电阻吃干抹净不再来回反弹，示波器上瞬间从满屏过冲毛刺变成干干净净的教科书方波！\n\nD 错在并 `100 μF` 电容直接把 24MHz 时钟干成一条死直线了。"
    },
    {
      "id": "v2-hw-dig-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "锁存器",
        "触发器",
        "数电基础",
        "边沿触发"
      ],
      "question": "数字电路基础中，对比 **锁存器（Latch）** 与 **触发器（Flip-Flop）** 的核心工作机理差异，完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "锁存器内部不含任何门电路反馈环路，无法保持历史输出状态，因此归类为纯组合逻辑电路"
        },
        {
          "key": "B",
          "text": "触发器属于电平敏感器件，锁存器属于时钟上升沿敏感器件，两者机理相同仅命名习惯相反"
        },
        {
          "key": "C",
          "text": "锁存器电平敏感，使能期间透明变化易透传毛刺；触发器边沿敏感，仅时钟沿锁存抗毛刺强"
        },
        {
          "key": "D",
          "text": "现代同步数字系统（如 STM32 与 FPGA）内部寄存器全部强制采用锁存器，禁止使用 D 触发器"
        }
      ],
      "answer": "C",
      "explanation": "数电里最常考的一组辨析：**Latch 电平触发（门开着期间外面风吹草动毛刺全透进来，静态时序分析极难做）** vs **Flip-Flop 边沿触发（只在快门咔嚓的那一瞬间抓拍一次，其余时间大门紧闭，抗毛刺极强，是现代同步 CPU/MCU/FPGA 寄存器的绝对主力）**！顺带记住**组合逻辑**（如与非门、多路选择器、译码器：输出只取决于当前输入，无记忆）与**时序逻辑**（含触发器/计数器/状态机：输出取决于当前输入 + 历史状态）的本质区分。"
    },
    {
      "id": "v2-hw-dig-2",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "译码器",
        "地址译码",
        "片选",
        "数电基础"
      ],
      "question": "一块嵌入式主板上用一颗 3-8 译码器（如 `74HC138`）把 CPU 的 3 根高位地址线 `A15~A13` 译码出 8 根低电平有效的片选信号 `Y0# ~ Y7#`，分别接到 8 颗外设芯片的 `CS#` 上。这种硬件译码电路的核心作用是？",
      "options": [
        {
          "key": "A",
          "text": "使 8 颗外设在同一时钟沿同时向公共数据总线写入数据，将访存带宽提高 8 倍"
        },
        {
          "key": "B",
          "text": "确保任一时刻至多 1 颗外设片选有效挂上总线，防止多设备同时输出冲突短路"
        },
        {
          "key": "C",
          "text": "将 3 根串行 SPI 数据线实时并转成 8 根高速并行数据线，提升总线突发速率"
        },
        {
          "key": "D",
          "text": "把 3.3V 逻辑电平放大 8 倍输出至 26.4V，用来直接驱动多路工业继电器阵列"
        }
      ],
      "answer": "B",
      "explanation": "这就是计算机组成原理里“内存/外设统一编址”背后的真实硬件电路！3 个比特输入有 `2^3 = 8` 种互不相交的编码组合，译码器保证同一时刻 `Y0# ~ Y7#` 里**严格只有 1 路有效**，其余 7 颗外设全部关闭三态输出门呈高阻态让出总线——CPU 只要读写不同地址区间，译码器自动无缝切到对应外设，零软件片选开销、零总线冲突！"
    },
    {
      "id": "v2-hw-rst-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "复位电路",
        "RC复位",
        "专用复位芯片",
        "上电时序"
      ],
      "question": "STM32 单板的 `NRST` 复位引脚常见两种电路：极简的 **RC 上电复位电路**（10kΩ 上拉 + 0.1μF 电容接地）与外加 **专用电源监控复位芯片**（如 TPS3823/MAX809）。在工业严苛场景（电源缓慢跌落或瞬间拔插抖动）下，专用复位芯片相比简单 RC 复位的关键优势是？",
      "options": [
        {
          "key": "A",
          "text": "RC 上电复位电路仅适用于 5V 传统单片机，在 3.3V 供电的 STM32 上物理上无法产生低电平"
        },
        {
          "key": "B",
          "text": "RC 复位电路每次上电都会产生安培级大浪涌电流，极易将 STM32 的 NRST 引脚直接击穿"
        },
        {
          "key": "C",
          "text": "专用复位芯片可在电源跌落瞬间自动备份片内 SRAM 数据，重启后让程序从断点无缝续跑"
        },
        {
          "key": "D",
          "text": "RC 在短时掉电或慢爬升时电容难放净易漏复位；专用芯片带精准门限与迟滞，可靠拉低保宽"
        }
      ],
      "answer": "D",
      "explanation": "做消费级小玩具/开发板，STM32 内部已经集成了 POR/PDR/BOR，外部一个 `0.1 μF` 电容（甚至 STM32 内部已有 40kΩ 上拉）配复位按键就够用；但在工业设备现场（电源线接触不良闪断 50ms、电池缓慢掉电），RC 电容还没放完电电源又起来了，芯片卡在半死不活的死锁态！外置专用复位芯片（很多还集成外部硬件看门狗 WDI 脚！）精准监测 3.3V 轨，只要跌破如 `2.93V` 立刻硬拉低 `NRST` 并保持满 200ms 复位脉宽，可靠性拉满！"
    },
    {
      "id": "v2-hw-rst-2",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "上电时序",
        "漏电倒灌",
        "多电源域",
        "单板硬件"
      ],
      "question": "一块多电源单板上，STM32（3.3V）和外接传感器/通信模组（独立 3.3V 供电）之间连着 UART TX/RX 线。休眠时硬件关断了外部模组的 3.3V 电源，但 STM32 的 `TX` 引脚依然保持空闲高电平 `3.3V` 连在模组 `RX` 脚上。实测发现关断电源的模组居然还在微弱工作且整板漏电流飙升！最根本的物理原因是？",
      "options": [
        {
          "key": "A",
          "text": "TX 高电平经模组 RX 的 ESD 二极管倒灌进断电 VDD，休眠断电前应把相连 IO 置低或高阻"
        },
        {
          "key": "B",
          "text": "关断模组供电后空闲高电平 TX 线会通过空间电磁耦合给模组无线供电，导致其持续微弱工作"
        },
        {
          "key": "C",
          "text": "只需在外部模组电源引脚多并联一颗 100μF 储能电容，即可彻底阻断 TX 引脚电流灌入模组"
        },
        {
          "key": "D",
          "text": "STM32 休眠时片内稳压器会顺着公共 GND 地线反向向外部模组输送电荷，进而引发静态漏电"
        }
      ],
      "answer": "A",
      "explanation": "每个做低功耗单板电源门控的工程师都一定踩过一次的“**幽灵供电（Back-Powering / 电流倒灌）**”神坑！几乎所有 CMOS 芯片的 IO 引脚内部都焊了一颗阴极接芯片 `VDD` 的 ESD 保护二极管。当你用 P-MOS 关掉了外部模组（如 ESP32 或 AHT20）的电源使模组 `VDD = 0V`，但 STM32 这边 UART `TX` 还挂着 `3.3V` 高电平（或者 I2C 外部上拉还挂在常通 3.3V 上！）——电流立刻欢快地从 `TX 3.3V → 模组 RX ESD 二极管 → 模组 VDD` 倒灌进去，把断了电的模组充到 `2.6V` 半死不活，不仅猛偷几毫安电，还可能烧毁 ESD 二极管或导致模组下次上电死机！铁律：**软件关断某外设电源前，必须先把连向它的所有 GPIO 全部输出低电平 `0` 或设为模拟高阻输入，且该外设的 I2C 上拉电阻必须接在受控电源轨而非常通电源轨上！**"
    },
    {
      "id": "v2-hw-wdg-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "硬件看门狗",
        "外部看门狗",
        "电源监控",
        "高可靠"
      ],
      "question": "既然 STM32 芯片内部已经自带了独立看门狗 IWDG，为什么医疗、工业控制和车载等高安全等级单板上，硬件工程师往往还要额外外挂一颗**外部硬件看门狗芯片**（通过单独 GPIO 翻转喂狗、超时直接拉低 `NRST`）？",
      "options": [
        {
          "key": "A",
          "text": "STM32 片内 IWDG 触发复位一次后即进入永久锁定失效状态，后续看门狗防护必须由外部芯片接力"
        },
        {
          "key": "B",
          "text": "片内独立看门狗 IWDG 无法在 FreeRTOS 多任务环境下正常工作，运行操作系统必须改用外部芯片"
        },
        {
          "key": "C",
          "text": "片内 IWDG 与 MCU 同硅片同电源域，遇闩锁、LSI 停振或启动前卡死时须靠外部芯片硬复位兜底"
        },
        {
          "key": "D",
          "text": "外部硬件看门狗可通过 SPI 接口直接读取固件指令流，发现死循环后能自动跳过故障代码并修复"
        }
      ],
      "answer": "C",
      "explanation": "功能安全（Functional Safety）里的核心理念叫**独立冗余（Independence）**——裁判不能跟运动员绑在同一条船上！片内 IWDG 虽然独立于主时钟，但依然跟 MCU 共用一颗芯片和同一套启动代码：如果上电瞬间在启动配置完 IWDG 前就卡死，或者芯片内部电源异常锁死，片内看门狗就指望不上了；外置硬件看门狗上电即自动开始倒计时，彻底独立于 MCU 硅片，只要 MCU 一段时间不翻转 `WDI` 引脚，直接硬拽 `NRST` 甚至切断主电源重上电！"
    },
    {
      "id": "v2-hw-wdg-2",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "外部看门狗",
        "Bootloader",
        "调试兼容",
        "硬件设计"
      ],
      "question": "带外部硬件看门狗芯片（超时 1.6 秒，无法通过软件关闭）的单板，在开发阶段用 Keil/pyOCD 打断点单步调试时，CPU 一停在断点超过 1.6 秒就会被外部看门狗硬拉 `NRST` 重启，根本没法调试！硬件设计时通常怎么优雅解决这个问题？",
      "options": [
        {
          "key": "A",
          "text": "直接在 Keil 里勾选 `Disable External Hardware Chip` 选项，SWD 协议会自动给外部芯片断电"
        },
        {
          "key": "B",
          "text": "用胶带把板子上的 8MHz 晶振贴住，就能阻止外部看门狗芯片计时"
        },
        {
          "key": "C",
          "text": "在看门狗复位输出到 `NRST` 之间预留 0Ω 跳线电阻或拨码开关（调试时断开、量产时焊通），或选用带禁用脚 `EN` 的看门狗芯片"
        },
        {
          "key": "D",
          "text": "把 Bootloader 和 APP 合并成 10 行代码，保证工程师在 1.6 秒内完成全部单步调试"
        }
      ],
      "answer": "C",
      "explanation": "贴近真实研发痛点的单板可测性设计（DFT）！片内 IWDG 可以通过写调试寄存器 `DBGMCU->APB1FZ |= DBGMCU_APB1_FZ_DBG_IWDG_STOP` 实现“CPU 停在断点时自动冻结片内看门狗”；但外部独立看门狗芯片根本不知道你接了 SWD 调试器（A 错），所以画原理图时必须在外部看门狗输出连 `NRST` 的路径上串一颗 0Ω 跳线电阻或留跳帽，研发板拔掉跳帽爽快单步调试，量产贴片焊上 0Ω 电阻！"
    },
    {
      "id": "v2-hw-soc-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "MCU",
        "DSP",
        "FPGA",
        "MPU",
        "芯片选型"
      ],
      "question": "在嵌入式硬件架构选型中，对比 **MCU（如 STM32F4）**、**MPU（如 i.MX6ULL/RK3568 跑 Linux）**、**DSP** 与 **FPGA** 的核心定位优势，下列说法最准确的是？",
      "options": [
        {
          "key": "A",
          "text": "DSP 架构精简仅适合执行按键扫描与低速继电器控制，缺乏硬件乘法器无法承担数字信号滤波任务"
        },
        {
          "key": "B",
          "text": "FPGA 依靠片内运行 C 语言多线程实现高并发处理，且单颗量产成本和静态待机功耗远低于 Cortex-M0"
        },
        {
          "key": "C",
          "text": "MCU 集成度高硬实时低功耗；MPU 带 MMU 跑 Linux；DSP 精于乘加滤波；FPGA 硬件真并行低延迟"
        },
        {
          "key": "D",
          "text": "MCU 因片内集成 Flash 与外设控制器，因此主频上限与图形多媒体算力普遍高于跑 Linux 的多核 MPU"
        }
      ],
      "answer": "C",
      "explanation": "把四类芯片的“绝活”一眼看清，面试聊方案选型不虚任何场景：MCU 像全能小管家（片上自带 Flash/SRAM/ADC/PWM，毫秒级启动、几块钱、微安待机、硬实时）；MPU（应用处理器）带 MMU 和多核高频、外挂 DDR/eMMC，专攻嵌入式 Linux、音视频编解码与复杂网络；DSP（如 TI C2000/C6000）硬件自带单周期 MAC 乘加器和循环寻址，专攻电机 FOC、雷达和音频数字滤波；FPGA 则是把硬件逻辑门数组现搭电路，做到纳秒级真正硬件并行（代价是贵且功耗高）。"
    },
    {
      "id": "v2-hw-soc-2",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "Cortex-A",
        "Cortex-R",
        "Cortex-M",
        "ARM架构"
      ],
      "question": "ARM 将其现代嵌入式处理器明确划分为 **Cortex-A**、**Cortex-R**、**Cortex-M** 三大系列。三者的核心定位与代表应用对应正确的是？",
      "options": [
        {
          "key": "A",
          "text": "三大系列内核全部强制内置 MMU 虚拟内存管理单元，彼此差异仅体现在最高主频与封装引脚数"
        },
        {
          "key": "B",
          "text": "Cortex-A 带 MMU 跑 Linux；Cortex-R 攻高安全硬实时；Cortex-M 做低功耗微控制器"
        },
        {
          "key": "C",
          "text": "Cortex-R 属于极简超低功耗内核，算力弱于 Cortex-M0 且全系列不支持缓存与硬件浮点单元"
        },
        {
          "key": "D",
          "text": "Cortex-M 专用于手机与服务器运行 64 位 Linux 系统；Cortex-A 则主要用于低成本遥控器单片机"
        }
      ],
      "answer": "B",
      "explanation": "按首字母一秒记住终身不忘：**A = Application**（应用级，带 MMU，如树莓派、i.MX6ULL、手机 SoC）、**R = Real-time**（硬实时高安全，常带紧耦合内存 TCM 与双核锁步检错 Lock-step，用在大厂车规 MCU、5G 基带和硬盘主控）、**M = Microcontroller**（微控制器，无 MMU，就是你天天用的 STM32F1/F4/H7，生态最庞大！）。"
    },
    {
      "id": "v2-hw-dbg-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "示波器",
        "逻辑分析仪",
        "调试工具",
        "排错"
      ],
      "question": "在你的简历技能里同时熟练使用**示波器**和**逻辑分析仪**定位总线问题。当遇到 I2C 通信偶发失败、怀疑是“上拉电阻过大导致上升沿太慢、或者 3.3V 电源存在 400mV 开关纹波”时，必须优先选用哪种仪器，为什么？",
      "options": [
        {
          "key": "A",
          "text": "两者任意选用皆可：功能完全一致，逻辑分析仪只是屏幕更小、便携性更高的精简版数字示波器"
        },
        {
          "key": "B",
          "text": "示波器：逻辑分析仪仅按门限采成 0/1 方波，唯有示波器能观测真实模拟斜率、振铃与电源纹波"
        },
        {
          "key": "C",
          "text": "逻辑分析仪：其通道多、采样深，能直接精准测量毫伏级模拟电源纹波及上升沿 RC 指数斜率曲线"
        },
        {
          "key": "D",
          "text": "数字万用表：切至直流电压档即可清晰捕捉 400kHz I2C 信号的纳秒级上升沿与瞬态过冲振铃"
        }
      ],
      "answer": "B",
      "explanation": "把两大调试神器的绝佳分工讲透（面试问调试能力必加分！）：\n- **逻辑分析仪**：通道多（8/16 通道）、存储深度极大且自带协议解码（一键解析 I2C/SPI/UART/CAN 连续几秒钟的几千帧数据！），专攻**查协议逻辑、帧顺序、时序超时、软件状态机**——但它内部只是一个数字比较器，会把严重畸变的 2.1V 斜坡美化成一条漂漂亮亮的直角方波骗过你！\n- **示波器**：高带宽高采样率还原真实模拟电压，专攻**查物理层电气质量**（I2C 上升沿 RC 拖尾、SPI 振铃过冲、电源纹波、上电时序、晶振起振幅度）！\n两件武器搭配：**先用逻辑分析仪抓协议哪一帧坏了，再用示波器看坏掉那一瞬间的模拟电平到底健不健康**！"
    },
    {
      "id": "v2-hw-pwm-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "PWM",
        "低通滤波",
        "DAC",
        "数模转换"
      ],
      "question": "当选用的低成本 STM32（如 STM32F103C8T6）片内没有硬件 DAC，但需要输出一个缓变的 0~3.3V 模拟直流控制电压时，经典替代方案是用定时器输出固定频率 PWM 再接一级 **RC 低通滤波器**。为兼顾低纹波和响应速度，PWM 频率 `f_pwm`、RC 截止频率 `f_c` 与目标模拟信号频率 `f_sig` 应满足什么关系？",
      "options": [
        {
          "key": "A",
          "text": "f_pwm ≪ f_c ≪ f_sig，使 PWM 频率远低于截止频率以原样通过并平滑为直流"
        },
        {
          "key": "B",
          "text": "f_sig ≪ f_c ≪ f_pwm，兼顾目标信号响应速度并对 PWM 开关基频充分衰减"
        },
        {
          "key": "C",
          "text": "输出模拟直流电压等于 3.3V × f_pwm，仅由频率决定而与 PWM 占空比毫无关系"
        },
        {
          "key": "D",
          "text": "须令 f_c = f_pwm，此时一阶 RC 滤波对 PWM 基波的衰减趋于无穷大且零纹波"
        }
      ],
      "answer": "B",
      "explanation": "PWM 占空比 `D` 的傅里叶展开 = **`直流分量 (D × VDD) + 基频 f_pwm 及其高次谐波`**！RC 低通滤波器（`f_c = 1 / (2πRC)`）的任务就是把高频的 `f_pwm` 及谐波狠狠砍掉、只放行直流和慢变信号 `f_sig`。所以要把 `f_pwm` 推得尽量高（比如几十~上百 kHz），把 `f_c` 设在 `f_pwm` 的 1/10~1/100（纹波极小），同时又保持高于你需要调节的信号变化速率 `f_sig`（否则阶跃响应慢吞吞），必要时后面再加一级运放电压跟随器隔离负载阻抗！"
    },
    {
      "id": "v2-hw-thm-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "热设计",
        "功耗估算",
        "结温",
        "LDO"
      ],
      "question": "某单板上一颗 LDO 满载耗散功率为 `1.5 W`，封装热阻 `R_θJA = 60 ℃/W`，密闭外壳内最高环境温度 `T_A = 55 ℃`，芯片最大允许结温 `T_J(max) = 125 ℃`。估算其芯片结温 `T_J` 及热设计结论为？",
      "options": [
        {
          "key": "A",
          "text": "T_J = 55 + 1.5×60 = 145 ℃ > 125 ℃，已严重超温，须换 Buck 降耗或加强散热"
        },
        {
          "key": "B",
          "text": "稳态芯片结温始终等于环境温度 55 ℃，耗散功率大小只影响续航不会抬升结温"
        },
        {
          "key": "C",
          "text": "T_J = 1.5×60 = 90 ℃，外壳环境温度不影响芯片内部结温，可长期满载安全运行"
        },
        {
          "key": "D",
          "text": "T_J = 55 + 60/1.5 = 95 ℃ < 125 ℃，结温余量充裕，当前单板无需额外散热措施"
        }
      ],
      "answer": "A",
      "explanation": "硬件热估算必会的一行公式：**`T_J = T_A + P × R_θJA`**！代入得 `55 + 1.5 × 60 = 145 ℃`，远远击穿 `125 ℃` 极限结温（而且工业设计通常要留出至少 20℃ 降额余量，即 `T_J ≤ 105 ℃`）。遇到发烫掉电重启动不动就怀疑软件死了，拿红外热成像/手背一测稳压芯片烫手，套这行公式一秒就知道是 LDO 压差发热触发了内部热关断保护（Thermal Shutdown）！"
    },
    {
      "id": "v2-hw-gnd-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "模拟地",
        "数字地",
        "单点接地",
        "PCB设计"
      ],
      "question": "在含高精度 ADC 模拟前端与高速数字 MCU 的混合信号单板上，处理 **模拟地（AGND）** 与 **数字地（DGND）** 时，核心工程目的是防止什么？现代多层板的主流做法是？",
      "options": [
        {
          "key": "A",
          "text": "防大电流数字回流窜入模拟地生噪声；常分区布局配统一完整地平面，或低频单点桥接"
        },
        {
          "key": "B",
          "text": "把大功率数字电机回流走线专门穿过模拟传感器下方，借由模拟铜皮辅助降低数字地阻抗"
        },
        {
          "key": "C",
          "text": "AGND 需接 3.3V 基准正极而 DGND 接 0V，以此拉大模拟前端信号的满量程动态输入范围"
        },
        {
          "key": "D",
          "text": "将 AGND 与 DGND 彻底物理断开永不相连，使模拟和数字电路各自处于完全独立的悬浮电位"
        }
      ],
      "answer": "A",
      "explanation": "把老教材“盲目一刀切裂地平面”和现代 EMC 正确认知区分开：AGND 和 DGND **最终必须相连同电位**（绝不能彻底断开悬浮，D 错，否则电压参考基准漂飞直接烧毁芯片或测不准！）。真正重要的是**“回流路径分家不串门”**——把模拟器件（运放、基准源、传感器）集中摆在一侧，把数字开关/Buck/电机驱动摆在另一侧，各自回流就近走各自的铜皮区域！如果乱切地平面又让高速 SPI 跨过了分割缝，反而会制造灾难性的 EMI 天线；在 4 层板上“严格分区布局 + 统一完整地平面”往往比瞎切地槽效果好得多！"
    },
    {
      "id": "v2-hw-pid-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "PID控制",
        "比例",
        "积分",
        "微分",
        "嵌入式控制"
      ],
      "question": "在嵌入式闭环控制（如恒温加热、电机调速、平衡车）中，关于 **PID 控制器** 三项系数（比例 `P`、积分 `I`、微分 `D`）各自核心作用及参数过大的典型副作用，完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "纯比例 P 控制在任何存在恒定负载扰动的系统里都能把静差压至零，因此无需引入 I 项"
        },
        {
          "key": "B",
          "text": "P 专门消除系统稳态误差；I 专门滤除高频传感器采样噪声；D 用于主动增大稳态误差"
        },
        {
          "key": "C",
          "text": "P 加速响应但过大易振荡；I 消静差但过大易积分饱和超调；D 抑超调但对高频噪声敏感"
        },
        {
          "key": "D",
          "text": "将 P、I、D 三个系数同步调至最大值，任何线性或非线性物理系统都能零超调瞬时稳定"
        }
      ],
      "answer": "C",
      "explanation": "用“开车停在红线前”秒懂 PID 三兄弟：\n- **`P`（现在有多远）**：离红线越远油门踩越猛——太小慢吞吞，太大刹不住来回晃（振荡），而且快到红线有阻力/坡度时推力太小停不到零误差（静差）；\n- **`I`（过去一直差多少）**：把一直消不掉的小静差慢慢累加起来推一把，彻底消除静差——但一旦执行器饱和卡死，积分越攒越大（**积分饱和 Integral Windup**），松手后猛冲出去巨幅超调，所以嵌入式代码必须加**积分限幅 / 抗饱和**！\n- **`D`（正在冲得多快）**：预判冲过头提前轻点刹车压住超调——但微分算的是 `(e_k - e_{k-1}) / Δt`，如果传感器原始 ADC 有一丁点高频抖动毛刺，一求导瞬间放大几十倍把电机震得嗡嗡响，所以 D 项前常加一阶低通滤波或用“不完全微分”！"
    },
    {
      "id": "v2-hw-iso-1",
      "category": "单板硬件与体系结构",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "光耦隔离",
        "磁耦隔离",
        "数字隔离",
        "工业单板"
      ],
      "question": "在工业 24V PLC、RS485 或强电控制单板上，常在 MCU 低压逻辑侧与外部高压接口侧之间放置隔离器件阻断地环路和高压窜入。对比传统 **光耦（如 PC817）** 与现代 **数字磁耦/容耦隔离器（如 ADuM1201 / ISO7721）**，下列说法准确的是？",
      "options": [
        {
          "key": "A",
          "text": "普通低速光耦 PC817 的传输速率可达 100Mbps，响应速度比现代数字容耦隔离器高一量级"
        },
        {
          "key": "B",
          "text": "光耦与磁耦内部实质都是靠一根细铜线直接电气连通两端，只是外壳包覆了高耐压绝缘层"
        },
        {
          "key": "C",
          "text": "只要信号线已加装光耦或磁耦隔离，两侧的电源正极和地线仍可直接短接，无需隔离电源"
        },
        {
          "key": "D",
          "text": "普通光耦便宜但慢、功耗高且易老化，适低速开关量；磁/容耦高速低耗长寿，适高速总线"
        }
      ],
      "answer": "D",
      "explanation": "记住工业电气隔离的铁律：**真正的电气隔离 = 信号隔离（光耦/磁耦/容耦） + 电源隔离（隔离 DC-DC 模块，两侧地平面完全分开留足安规爬电距离）**！如果信号加了昂贵的隔离芯片，结果电源地却偷偷连在一起（C 错），隔离瞬间白做！选型上：几 Hz 的 24V 开关输入用几毛钱的 PC817 光耦物美价廉；但 500kbps CAN、高速 SPI 或 1Mbps RS485，普通光耦微秒级开关延迟直接把波形拖死，必须用高速光耦（如 6N137）或更省电紧凑的现代**数字磁耦/容耦隔离芯片**！"
    },
    {
      "id": "v2-os-ptc-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "进程",
        "线程",
        "协程",
        "资源隔离"
      ],
      "question": "关于操作系统中 **进程（Process）**、**线程（Thread）** 与 **协程（Coroutine）** 的本质区分，下列说法完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "进程是资源分配基本单位（独立地址空间）；线程是调度基本单位（共享堆与FD、独占栈）；协程由用户态协作调度"
        },
        {
          "key": "B",
          "text": "一个线程触发段错误崩溃只会由内核单独回收该线程的私有栈，绝不会影响同一进程内其他正常线程继续运行"
        },
        {
          "key": "C",
          "text": "协程由 Linux 内核定时抢占式调度，每次协程切换都必须陷入内核态刷新页表基址寄存器并清空 TLB"
        },
        {
          "key": "D",
          "text": "线程拥有完全独立的虚拟地址空间和文件描述符表，同一主机上的多个进程则默认共享同一块堆内存与全局变量"
        }
      ],
      "answer": "A",
      "explanation": "把三者的隔离边界和成本分层理清：\n- **进程**：独立地址空间、独立页表、独立文件描述符表——隔离最彻底（一个进程段错误崩了绝不拖累别的进程），但创建/切换开销大、通信要走 IPC；\n- **线程**：共享同一进程的代码段、全局变量、堆区、打开的文件，**各自独占栈空间、寄存器上下文、线程 ID 和 `errno`**——通信极快且切换省去切页表，但因为共享地址空间，**任意一个线程触发 `SIGSEGV` 段错误会连带把整个进程一起干掉**（B 错！顺便对比 FreeRTOS：STM32 无 MMU，所有 FreeRTOS 任务本质更像共享全局地址空间的“线程”）；\n- **协程**：纯用户态自己切栈和寄存器，零内核态切换开销，但是**协作式**的，一旦某个协程里执行了同步阻塞系统调用，整个承载它的 OS 线程都会被卡住！"
    },
    {
      "id": "v2-os-ptc-2",
      "category": "操作系统与并发",
      "type": "multiple",
      "difficulty": 2,
      "tags": [
        "线程",
        "栈",
        "资源共享",
        "操作系统"
      ],
      "question": "在同一 Linux 进程内创建的两个 POSIX 线程（`pthread`）之间，下列哪些资源是**各线程私有（独占）**而不是共享的？（多选）",
      "options": [
        {
          "key": "A",
          "text": "各自的 CPU 寄存器上下文（包括程序计数器 PC 和栈指针 SP）"
        },
        {
          "key": "B",
          "text": "各自的线程局部存储（TLS / `__thread`）与标准错误码 `errno`"
        },
        {
          "key": "C",
          "text": "各自的调用栈（Thread Stack）及栈上的局部变量"
        },
        {
          "key": "D",
          "text": "进程内通过 `malloc()` 申请的堆（Heap）内存和全局变量"
        }
      ],
      "answer": [
        "A",
        "B",
        "C"
      ],
      "explanation": "面试高频多选/追问：同进程多线程共享 `.text`、`.data`、`.bss`、堆区（Heap）以及打开的文件描述符表（所以 D 是共享的！）；而每个线程**私有**的有：自己的栈帧、CPU 寄存器状态（PC/SP 等）、线程 ID（TID）、信号掩码（Signal Mask），以及线程私有的 `errno`（早期 C 里 `errno` 是普通全局变量多线程会踩坏，现代 Linux 下 `errno` 实际是一个展开为 `(*__errno_location())` 的线程局部存储宏！）。"
    },
    {
      "id": "v2-os-ptc-3",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "多进程",
        "多线程",
        "架构选型",
        "嵌入式Linux"
      ],
      "question": "在嵌入式 Linux 网关设备软件架构选型时，决定“拆成多个独立进程”还是“放在一个进程里开多个线程”，最核心的工程权衡依据是？",
      "options": [
        {
          "key": "A",
          "text": "嵌入式 Linux 内核限制用户态最多只能启动两个并发进程，复杂业务必须全部放进多线程"
        },
        {
          "key": "B",
          "text": "多线程之间因为天然由内核调度器串行保护，访问共享全局数据结构时无需加任何互斥锁"
        },
        {
          "key": "C",
          "text": "强容错隔离（防单模块崩溃拖垮主控）选多进程；高频低延迟共享大内存且代码受控选多线程"
        },
        {
          "key": "D",
          "text": "多进程在多核 ARM 处理器上只能绑定单核串行运行，只有多线程才能利用多核并行加速"
        }
      ],
      "answer": "C",
      "explanation": "这就是大厂架构设计面最看重的权衡感：Chrome 浏览器为啥把每个标签页做成独立进程？防一个网页渲染崩了整个浏览器闪退！嵌入式 Linux 网关也一样：把高危易崩的第三方协议解析/云端上报模块做成独立进程（配合 `systemd`/看门狗秒拉起），与底层硬控主进程彻底内存隔离；而在单个采集进程内部，接收、滤波、落盘之间要高频零拷贝共享 RingBuffer，用多线程（或加共享内存）开销最小！\n\nD 错在多进程同样能被调度器分发到多核真并行；B 恰恰说反，多线程共享内存反而最需要精细加锁。"
    },
    {
      "id": "v2-os-sch-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "进程状态",
        "就绪态",
        "阻塞态",
        "状态转换"
      ],
      "question": "关于操作系统经典三态/五态模型（新建、就绪 Ready、运行 Running、阻塞 Blocked、终止）之间的合法状态转换，下列哪条路径在内核调度中是**绝对不可能直接发生**的？",
      "options": [
        {
          "key": "A",
          "text": "运行态 → 就绪态（例如分配的时间片用完，或被更高优先级任务抢占）"
        },
        {
          "key": "B",
          "text": "阻塞态 → 运行态（等的数据一到直接绕过就绪队列霸占 CPU 执行）"
        },
        {
          "key": "C",
          "text": "阻塞态 → 就绪态（等待的信号量或 I/O 事件到达，被唤醒排入就绪队列）"
        },
        {
          "key": "D",
          "text": "运行态 → 阻塞态（例如线程调用 `read()` 等待串口数据或等待互斥锁）"
        }
      ],
      "answer": "B",
      "explanation": "画张三角形记住唯一禁行的单向边：**阻塞态绝不能直接跳到运行态，必须先转入就绪态（Ready）等待调度器选中！** 原因很直观：你等的数据到了，但此时 CPU 上可能正跑着优先级比你更高的任务（比如你在 STM32 FreeRTOS 里看到 DMA 释放了信号量唤醒低优先级任务，它只能先进就绪队列排队，绝不能强行踹飞高优先级任务！）。同理，就绪态也不能直接变阻塞态——你连 CPU 都没拿到，哪有机会去调用阻塞 API 呢！"
    },
    {
      "id": "v2-os-sch-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "调度算法",
        "抢占式",
        "时间片轮转",
        "饥饿"
      ],
      "question": "对比经典进程调度算法（FCFS 先来先服务、SJF 短作业优先、RR 时间片轮转、静态优先级调度、多级反馈队列 MLFQ），关于“任务饥饿（Starvation）”风险的判断，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "抢占式实时调度（如 FreeRTOS）因为按固定优先级严格抢占，天然能够保证低优先级任务绝不饥饿"
        },
        {
          "key": "B",
          "text": "静态优先级与 SJF 易致低优/长任务饥饿；老化（Aging）、时间片轮转或 CFS 虚拟运行时间可防饥饿"
        },
        {
          "key": "C",
          "text": "时间片轮转（RR）算法会让排在就绪队列尾部的任务长期拿不到时间片，从而必然发生永久性任务饥饿"
        },
        {
          "key": "D",
          "text": "先来先服务（FCFS）对短交互任务平均响应延迟最低，因此成为现代桌面 OS 和 RTOS 的默认核心算法"
        }
      ],
      "answer": "B",
      "explanation": "把通用 OS（如 Linux CFS 追求公平防饥饿）和实时 RTOS（如 FreeRTOS 追求高优先级确定性抢占）做个对比瞬间通透：Linux 的 **CFS（完全公平调度器）** 用红黑树按 `vruntime`（虚拟运行时间）挑跑得最少的进程，谁憋久了谁最先跑，绝不饥饿；而 FreeRTOS 这种严格**静态优先级抢占式**调度，高优先级只要死循环不阻塞，低优先级就会 100% 永久饥饿（所以你在设计天气时钟任务时才要精心控制各任务优先级和阻塞让出！）。"
    },
    {
      "id": "v2-os-sch-3",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "并发",
        "并行",
        "多核",
        "单核"
      ],
      "question": "面试官常问：“单核 STM32F407 跑 FreeRTOS 开了 4 个任务，这属于并发（Concurrency）还是并行（Parallelism）？”下列回答最精准的是？",
      "options": [
        {
          "key": "A",
          "text": "既不是并发也不是并行：单核单片机没有多核同时写内存的物理条件，因此不存在竞态与数据同步问题"
        },
        {
          "key": "B",
          "text": "属于真正硬件并行：只要操作系统创建了 4 个就绪任务，单核 CPU 硬件就能在同一时钟周期并行执行 4 条指令"
        },
        {
          "key": "C",
          "text": "属于并发而非并行：单核任意瞬间只执行 1 个任务，靠高速抢占交替推进；多核同一瞬间跑多任务才叫并行"
        },
        {
          "key": "D",
          "text": "并行只能在单核上通过时间片轮转交替切换实现，而并发必须依赖 4 核及以上对称多处理器才能实现"
        }
      ],
      "answer": "C",
      "explanation": "Rob Pike 的经典金句记住就秒杀：**并发是关于“同时应对很多事（结构/交替推进）”，并行是关于“同时做很多事（物理同一时刻多核执行）”**。你的单核 STM32F407 跑 4 个 FreeRTOS 任务是典型的**单核并发**——但千万别以为单核并发就安全（A 错），因为任一指令间隙都可能被中断或高优先级任务打断切走，一样会撞出严重竞态！"
    },
    {
      "id": "v2-os-con-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "并发三大特性",
        "原子性",
        "可见性",
        "有序性"
      ],
      "question": "并发编程必须守住三大基石特性：**原子性（Atomicity）、可见性（Visibility）、有序性（Ordering）**。下列关于三者及常见手段覆盖范围的判断，完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "指令有序性问题仅在单核裸机中断场景中出现，多核现代处理器严格按源码逐行顺序执行绝不会乱序"
        },
        {
          "key": "B",
          "text": "原子性防操作撕裂、可见性保修改跨核可见、有序性防乱序；仅靠 `volatile` 无法保证多核原子性与有序性"
        },
        {
          "key": "C",
          "text": "在多核 CPU 上只需靠缓存一致性协议保证可见性，执行共享计数器的 `cnt++` 就不需要原子指令或互斥锁"
        },
        {
          "key": "D",
          "text": "只要给所有共享变量统一加上 C 语言 `volatile` 关键字，就能在多核环境下同时保证原子性、可见性和有序性"
        }
      ],
      "answer": "B",
      "explanation": "把三大特性和 C/硬件知识融会贯通：\n- **原子性**：`cnt++` 在 Load/Store 架构上是 3 条指令，不加锁或不用 `LDREX/STREX`/C11 `_Atomic` 就会在中间被抢占撕裂；\n- **可见性**：多核各自有私有 L1 Cache（或编译器把值留在寄存器），一核改了另一核可能看不到，需要 Cache 一致性协议 + 内存屏障 / 锁的 Acquire-Release 语义；\n- **有序性**：编译器优化重排 + 现代超标量 CPU 乱序执行/写缓冲会让“先填数据再置 `ready=1`”被别核看到“先 `ready=1` 后数据还没到”！必须靠内存屏障（`DMB`/C11 `memory_order_release/acquire`）或互斥锁（锁内部自带完整内存屏障！）一举解决三大问题！"
    },
    {
      "id": "v2-os-con-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "单核多线程",
        "加锁",
        "竞态条件",
        "上下文切换"
      ],
      "question": "经典面试题：“在一台**只有单核 CPU** 的机器上跑多线程程序，多个线程共同执行 `g_total++;`，是否仍然需要加锁或原子操作？为什么？”",
      "options": [
        {
          "key": "A",
          "text": "必须加锁或用原子操作：`g_total++` 拆成读-改-写多条指令，线程中途被抢占切换后回写会覆盖丢失更新"
        },
        {
          "key": "B",
          "text": "只有当并发线程数超过系统时间片阈值（如 10 个以上）才需加锁，仅 2 个线程在单核上不会冲突"
        },
        {
          "key": "C",
          "text": "单核环境下只需在自增前调用 `sleep(0)` 主动让出一次调度机会，即可保证后续 `g_total++` 的原子性"
        },
        {
          "key": "D",
          "text": "不需要，单核 CPU 任意时刻只执行一条指令流，物理上不可能出现两个线程同时修改 `g_total` 的竞态"
        }
      ],
      "answer": "A",
      "explanation": "200 页 PDF《操作系统篇》第 18 题原题级高频考点！单核虽然同一纳秒只执行一条指令，但**内核调度器的抢占（时间片耗尽、外设中断唤醒高优线程）可以发生在任意两条汇编指令的缝隙里**！线程 A 执行完 `LDR r0, [addr]`（读到 10）就被切走，线程 B 完整跑完 `LDR/ADD/STR` 把内存改成 11，再切回线程 A，线程 A 的寄存器现场恢复 `r0 = 10`，接着 `ADD/STR` 把 11 写回内存——两次自增最终只加了 1！所以**只要存在抢占式调度（或中断），单核照样必须加锁或使用原子操作**！"
    },
    {
      "id": "v2-os-con-3",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "内存屏障",
        "指令重排",
        "无锁编程",
        "Release-Acquire"
      ],
      "question": "在多核 ARM（如双核 Cortex-A Linux 设备）上写无锁生产-消费同步：\n```c\n// 核 0（生产者）          // 核 1（消费者）\ng_data = 42;             while (!g_ready) {}\ng_ready = 1;             use(g_data);\n```\n即使给 `g_ready` 加了 `volatile`，在弱内存序的多核 ARM 上，核 1 仍极小概率看到 `g_ready == 1` 但读出的 `g_data` 却是旧值 `0`。最根本的硬件原因与修法是？",
      "options": [
        {
          "key": "A",
          "text": "ARM 属弱内存序，编译器或写缓冲可能重排写/读可见顺序；须在写标志前加 Release、读标志后加 Acquire 屏障"
        },
        {
          "key": "B",
          "text": "ARM 多核芯片的 L1 缓存默认禁止核 0 修改的全局变量对核 1 可见，必须通过核间串口或磁盘中转传递"
        },
        {
          "key": "C",
          "text": "核 1 的 `while (!g_ready)` 轮询速度过快导致总线拥塞，只需在循环体里插入若干条 `nop` 空指令即可保序"
        },
        {
          "key": "D",
          "text": "因为 `g_data` 与 `g_ready` 未紧邻定义在同一语句，只要合并写成 `int g_data, g_ready;` 就能彻底禁止乱序"
        }
      ],
      "answer": "A",
      "explanation": "这就是从单片机进阶到多核 ARM Linux 驱动必须打通的**弱内存序（Weak Memory Ordering）**概念！核 0 自己看 `g_data = 42` 和 `g_ready = 1` 毫无依赖，为了提速，编译器或 CPU 的 Store Buffer（写缓冲）完全可能把 `g_ready = 1` 先刷进共享缓存让核 1 看见，而 `g_data = 42` 还在半路上！修法就是经典的 **Release-Acquire 配对**（Linux 内核里的 `smp_wmb()`/`smp_rmb()` 或 C11 `atomic_store_explicit(..., memory_order_release)` + `atomic_load_explicit(..., memory_order_acquire)`）：保证在 `g_ready = 1` 对外可见之前，`g_data = 42` 必然已经先一步对外可见！"
    },
    {
      "id": "v2-os-lck-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "互斥锁",
        "自旋锁",
        "睡眠",
        "忙等"
      ],
      "question": "对比 **互斥锁（Mutex）** 与 **自旋锁（Spinlock）** 在拿不到锁时的核心行为差异与适用场景，下列说法完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "互斥锁拿不到锁时会在原地死循环空转不释放 CPU，因此在不可睡眠的硬件中断服务函数里应优先选用互斥锁"
        },
        {
          "key": "B",
          "text": "在单核且不可抢占的执行环境下，让当前线程用纯自旋锁原地忙等另一线程释放锁是最快且绝对安全的同步方式"
        },
        {
          "key": "C",
          "text": "互斥锁拿不到会睡眠让出 CPU（适长临界区、有切换开销）；自旋锁原地忙等（无切换开销、适极短临界区与中断）"
        },
        {
          "key": "D",
          "text": "自旋锁拿不到锁时会主动将当前线程挂入阻塞队列休眠，因此最适合保护耗时 500ms 的磁盘或网络读写临界区"
        }
      ],
      "answer": "C",
      "explanation": "选锁的铁律就看两件事：**① 临界区耗时多长？② 当前上下文允不允许睡眠？**\n- 临界区很长（比如几毫秒读写 I2C/Flash/网络）→ 用 **Mutex 互斥锁**，拿不到锁乖乖睡觉让出 CPU 给别人干活；\n- 临界区极短（几十纳秒改两个链表指针）或者处在**不能睡眠的中断上下文** → 用 **Spinlock 自旋锁**（Linux 内核里在中断/进程共享时用 `spin_lock_irqsave()` 顺带关本核中断，防止在单核上自己拿了自旋锁被中断重入自旋死锁——这也顺便揭穿了 B 项的陷阱：单核不抢占下忙等锁，持有锁的人根本没机会上 CPU 放锁，必永久死锁！）。"
    },
    {
      "id": "v2-os-lck-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "读写锁",
        "rwlock",
        "并发优化",
        "同步机制"
      ],
      "question": "某配置文件或路由表在运行期 **99% 的操作是多线程并发读取，只有 1% 是偶尔更新写入**。相比普通互斥锁（Mutex），改用 **读写锁（Read-Write Lock）** 的核心性能优势及需防范的隐患是？",
      "options": [
        {
          "key": "A",
          "text": "读写锁内部实现比普通互斥锁更轻量，即使在 90% 均为写操作的场景下吞吐也一定高于互斥锁"
        },
        {
          "key": "B",
          "text": "允许读线程和写线程在同一微秒内并发读写同一块共享数据结构，彻底消除所有临界区互斥等待"
        },
        {
          "key": "C",
          "text": "允许多个写线程同时并行修改共享路由表，但同一时刻仅允许唯一一个读线程进入临界区查询"
        },
        {
          "key": "D",
          "text": "支持多读并发提升吞吐、写锁独占互斥；但在读优先策略下若读请求源源不断，需防范写线程饥饿"
        }
      ],
      "answer": "D",
      "explanation": "一句话记住读写锁法则：**读读共享、读写互斥、写写互斥**！读多写少场景吞吐率直接起飞。但面试官一定会追问两个细节：① **写饥饿**——如果采用“读优先”，线程 1 在读、线程 2 刚进来读、线程 1 退出、线程 3 又进来读……写线程永远插不进去饿死（所以工程常用“写优先”或排队公平读写锁）；② 读写锁内部维护计数器比普通互斥锁略重，如果写操作占比高，反而直接用普通 Mutex 更快（Linux 内核对极致读多写少场景甚至用了无锁读的 **RCU** 机制！）。"
    },
    {
      "id": "v2-os-lck-3",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "信号量",
        "互斥锁",
        "PV操作",
        "所有权"
      ],
      "question": "从操作系统与 RTOS 原理对比 **信号量（Semaphore）** 与 **互斥锁（Mutex）**，下列哪项核心区别是正确的？",
      "options": [
        {
          "key": "A",
          "text": "互斥锁强调所有权（谁锁谁解、支持优先级继承）；信号量强调计数与同步（可管多资源、支持跨任务/中断释放）"
        },
        {
          "key": "B",
          "text": "互斥锁没有持有者概念，可由线程 A 加锁后交由毫无关系的线程 B 随意解锁，常用于跨线程事件通知"
        },
        {
          "key": "C",
          "text": "信号量的内部计数值在任何操作系统中都只能初始化为 0 或 1，绝不允许用来管理大于 1 的资源池"
        },
        {
          "key": "D",
          "text": "二值信号量与互斥锁在内核调度和优先级处理上完全等价，在任何 RTOS 中都可以不加区分直接互换"
        }
      ],
      "answer": "A",
      "explanation": "一句话分清两者使命：**互斥锁管“独占权限（保护临界资源）”，信号量管“事件同步与资源计数（生产者-消费者）”**！比如你天气时钟里“SPI2+DMA1 中断释放、显示任务获取”，释放者和获取者是两个不同执行流，必须用**信号量**（或任务通知）；而多任务保护共享的 I2C 外设句柄，加锁和解锁是同一个任务成对完成且要防优先级翻转，必须用**互斥锁**！"
    },
    {
      "id": "v2-os-dlk-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "死锁",
        "四必要条件",
        "破坏条件"
      ],
      "question": "操作系统中产生 **死锁（Deadlock）** 必须同时满足四个必要条件：**互斥、占有且等待、不可剥夺、循环等待**。工程代码里最简单有效、成本最低的死锁预防手段“**全局按固定顺序加锁**（如规定所有线程必须先拿锁 1 再拿锁 2）”直接破坏了哪一个条件？",
      "options": [
        {
          "key": "A",
          "text": "破坏了互斥（Mutual Exclusion）条件"
        },
        {
          "key": "B",
          "text": "破坏了循环等待（Circular Wait）条件"
        },
        {
          "key": "C",
          "text": "同时破坏了全部四个条件，并使所有共享资源不再需要加锁"
        },
        {
          "key": "D",
          "text": "破坏了不可剥夺（No Preemption）条件"
        }
      ],
      "answer": "B",
      "explanation": "把四个必要条件和真实写代码的解法对上号：\n- **互斥**：硬件外设（如 I2C 总线、UART）天生必须互斥，几乎无法破坏；\n- **占有且等待**：可通过一次性申请全部所需资源或用带超时的 `trylock` 拿不到第二把锁就主动放掉第一把锁来破坏；\n- **不可剥夺**：通常锁不能强行抢走（否则数据写一半烂掉了），同样靠超时释放协作解决；\n- **循环等待（最容易工程化破坏！）**：给所有锁编个号 `L1 < L2 < L3`，代码规范强制全团队**永远按编号从小到大加锁**，彻底消灭“线程 A 拿 L1 等 L2、线程 B 拿 L2 等 L1”的环形死结！"
    },
    {
      "id": "v2-os-dlk-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "死锁",
        "重入死锁",
        "异常路径",
        "代码排查"
      ],
      "question": "单线程或多线程程序中，即使全程序只有 **唯一一把普通非递归互斥锁 `lock`**，依然可能发生死锁！以下哪种编码失误最常造成“单把锁自锁死”？",
      "options": [
        {
          "key": "A",
          "text": "在成功调用 `unlock` 释放这把互斥锁之后，紧接着调用了 `printf()` 向终端打印了一条调试日志"
        },
        {
          "key": "B",
          "text": "在 `main()` 初始化阶段只对这把互斥锁执行了一次配对加锁与解锁，之后再未在工作线程中使用"
        },
        {
          "key": "C",
          "text": "持锁后异常分支提前 `return` 忘了 `unlock`，或持锁期间又调用内部再次请求同一把锁的子函数/递归"
        },
        {
          "key": "D",
          "text": "两个工作线程按时间片轮流串行获取并正常释放这把锁，且临界区内部没有任何异常提前返回路径"
        }
      ],
      "answer": "C",
      "explanation": "很多同学以为“至少两把锁交叉拿才会死锁”，实战里**单把锁自己锁死自己**出现频率更高！典型两种写法：① `lock(m); if (err) return -1; unlock(m);`——错误分支一走，锁永远没人解（用 `goto out_unlock;` 或 C++ `std::lock_guard` RAII 彻底根治！）；② 函数 `A()` 拿了普通非递归锁 `m` 又调了函数 `B()`，`B()` 开头也写了 `lock(m)`，自己等自己放锁瞬间卡死（需要时拆分无锁内部函数 `B_locked()` 或谨慎改用递归互斥锁 `xSemaphoreCreateRecursiveMutex`）。"
    },
    {
      "id": "v2-os-dlk-3",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "死锁排查",
        "GDB",
        "pstack",
        "Linux调试"
      ],
      "question": "一个运行在嵌入式 Linux 上的多线程采集服务突然彻底卡死无响应（CPU 占用率接近 0%），怀疑发生了互斥锁死锁。在线上环境最直接高效的定位排查手段是？",
      "options": [
        {
          "key": "A",
          "text": "直接重启 Linux 系统并清空核心转储日志，因为发生互斥锁死锁后内核会禁止任何调试器挂载查看线程调用栈"
        },
        {
          "key": "B",
          "text": "通过 `top` 观察到进程 CPU 占用率接近 0% 说明全部线程处于正常空闲态，可排除死锁转而排查网线或路由故障"
        },
        {
          "key": "C",
          "text": "用 `gdb -p <pid>` 挂载执行 `thread apply all bt`，定位阻塞锁及持有者"
        },
        {
          "key": "D",
          "text": "定位前应先把业务代码里所有 `pthread_mutex_lock` 全部删掉并重新编译，彻底取消加锁即可根除死锁风险"
        }
      ],
      "answer": "C",
      "explanation": "实操排查套路记死：`top` 一看卡死进程 **CPU 0%** → 八成是阻塞死锁（如果 CPU 100% 则多半是死循环或自旋锁活锁！）；直接 `gdb -p <pid>` 附加上去敲 `info threads` + `thread apply all bt`，立刻看到线程 2 停在等锁 `m2`、线程 3 停在等锁 `m1`，再 `p m1.__data.__owner` 和 `p m2.__data.__owner`，循环等待环 30 秒水落石出！如果是 STM32 FreeRTOS 发生死锁，同样用 Keil/pyOCD 暂停芯片，在 FreeRTOS 插件窗口看各任务状态全是 `Blocked` 及各自卡在哪个 Mutex 句柄，瞬间锁定！"
    },
    {
      "id": "v2-os-ipc-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "IPC",
        "进程间通信",
        "共享内存",
        "管道"
      ],
      "question": "Linux 提供多种进程间通信（IPC）机制：匿名管道（Pipe）、命名管道（FIFO）、消息队列、共享内存（Shared Memory）、信号（Signal）、Unix 域套接字（Unix Domain Socket）。其中**数据吞吐最快、内核态拷贝次数最少**的是哪一种，它必须配套什么才能安全使用？",
      "options": [
        {
          "key": "A",
          "text": "匿名管道最快（读写完全绕过内核缓冲区零拷贝），且天然支持任意毫无亲缘关系的独立进程双向全双工通信"
        },
        {
          "key": "B",
          "text": "消息队列吞吐高于共享内存，且共享内存底层自带强互斥锁保护，多进程并发读写同一区域绝不会产生竞态"
        },
        {
          "key": "C",
          "text": "共享内存最快（同一物理页映射到多进程虚拟空间，零内核拷贝）；但它不带同步机制，须配合信号量或锁使用"
        },
        {
          "key": "D",
          "text": "信号（Signal）传输吞吐最高且单次可携带 10MB 原始视频帧，是嵌入式音视频进程间大流量传输的首选"
        }
      ],
      "answer": "C",
      "explanation": "把 Linux 六大 IPC 选型一眼分清：\n- **匿名管道 Pipe**：半双工字节流，**仅限亲缘进程**（父子/兄弟），数据经内核缓冲拷贝 2 次；\n- **命名管道 FIFO**：有路径名，可用于无亲缘进程，仍经内核缓冲；\n- **消息队列**：按消息块（有类型、有边界）传递，不粘包，但有内核拷贝和大小限制；\n- **共享内存（SHM）**：**最快！** 一旦 `shmat`/`mmap` 映射建好，进程 A 写完进程 B 直接指针读取，**0 次内核态数据拷贝**（适合摄像头视频帧、雷达点云大吞吐传输！），唯一前提是它**不管同步互斥**，必须自己配信号量/原子环形索引；\n- **信号 Signal**：唯一异步通知机制，只能传极少量控制事件（如 `SIGTERM`/`SIGUSR1`），不能传大块业务数据；\n- **Unix Domain Socket**：全双工、无亲缘限制、支持传文件描述符（`SCM_RIGHTS`），现代嵌入式 Linux 服务间（如进程 RPC）最常用！"
    },
    {
      "id": "v2-os-ipc-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "IPC",
        "共享内存",
        "Unix Socket",
        "架构选型"
      ],
      "question": "在一个嵌入式 Linux 智能摄像头项目中，采集进程需要把 30fps 的 `1080p` 原始视频帧（每帧约 3MB）实时送给 AI 推理进程分析，同时两者之间还需要频繁传递控制指令（如“切分辨率”、“抓拍一张”）。最工程化的 IPC 组合方案是？",
      "options": [
        {
          "key": "A",
          "text": "先把 3MB 视频帧写进本地 Flash/eMMC 临时文本文件，AI 进程每秒轮询 `fopen` 读取解析完成后再删除"
        },
        {
          "key": "B",
          "text": "使用普通匿名管道把每帧 3MB 视频按 1 字节一次 `write()` 逐次发给无亲缘关系的 AI 推理进程以降低延迟"
        },
        {
          "key": "C",
          "text": "把每帧 3MB 的原始视频数据拆成 300 万次 `kill(pid, SIGUSR1)` 信号逐字节发给 AI 进程，零拷贝最快"
        },
        {
          "key": "D",
          "text": "大体积视频帧走共享内存环形缓冲池（零拷贝），小体积控制指令与帧就绪通知走 Unix 域套接字或 `eventfd`"
        }
      ],
      "answer": "D",
      "explanation": "这就是大厂嵌入式 Linux 多媒体/机器人（如 ROS2 / Binder / Wayland）里标准的 **“数据面与控制面分离”** 架构：每秒 `3MB × 30 = 90 MB/s` 的大数据面如果走普通管道或 Socket 拷贝，光 `memcpy` 和内核态切换就把低功耗 ARM CPU 拖垮了，放进共享内存多槽缓冲池做到零拷贝；控制指令和“第 k 号缓冲槽就绪”的轻量通知走 Unix Socket 或 `eventfd`（还能无缝挂进 `epoll` 事件循环！），优雅高效！"
    },
    {
      "id": "v2-os-ipc-3",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "IPC",
        "管道",
        "消息队列",
        "粘包"
      ],
      "question": "对比 Linux **管道（Pipe/FIFO）** 与 **POSIX/System V 消息队列** 在数据边界上的本质区别，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "单根匿名管道默认支持双向全双工同时收发，父子进程无需分别创建两根管道即可在同一个 `fd` 上双向并发通信"
        },
        {
          "key": "B",
          "text": "管道是无边界字节流（连写两次可能一次读出粘包）；消息队列保留消息边界（按条收发且可按类型/优先级读取）"
        },
        {
          "key": "C",
          "text": "消息队列中的未读报文默认实时落盘保存在物理文件系统里，嵌入式设备异常断电重启后队列数据会自动完整保留"
        },
        {
          "key": "D",
          "text": "管道严格按每次 `write()` 写入长度保留独立消息边界绝不粘包，而消息队列会把所有报文拼成连续无边界字节流"
        }
      ],
      "answer": "B",
      "explanation": "把管道（Pipe/FIFO）类比成 TCP/UART——它们都是**无消息边界的字节流**，连发两包可能被一次性读出来，应用层需要自己做帧头+长度定界；而消息队列（以及 UDP / FreeRTOS Queue）是**面向消息/报文的**，发送方送进一条 10 字节消息再送一条 15 字节消息，接收方第一次读严格只拿走第一条 10 字节，绝不和下一条混在一起！"
    },
    {
      "id": "v2-os-vmm-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "虚拟内存",
        "页表",
        "MMU",
        "进程隔离"
      ],
      "question": "现代操作系统（如 Linux）引入 **虚拟内存（Virtual Memory）** 机制给每个进程提供看似连续且独立的地址空间。以下哪项**不是**虚拟内存的核心优势？",
      "options": [
        {
          "key": "A",
          "text": "支持按需分页（Demand Paging）、写时复制（COW）及动态库 `.so` 物理只读页在多进程间共享"
        },
        {
          "key": "B",
          "text": "进程间地址空间完全隔离，一个进程指针越界不会踩坏其他进程或内核的物理内存"
        },
        {
          "key": "C",
          "text": "使每次内存读写都省去硬件地址翻译步骤，比无 MMU 单片机直接访存速度更快"
        },
        {
          "key": "D",
          "text": "允许程序逻辑上连续的大块内存映射到物理上分散不连续的物理页框，极大缓解外部碎片"
        }
      ],
      "answer": "C",
      "explanation": "选 C（本题找“不是优势”）。虚拟内存用 MMU 把虚拟地址翻译成物理地址其实带来了**额外硬件与查表开销**（所以才必须加高速 **TLB 快表** 缓存常用页表项来把翻译开销压到接近零），它绝不可能比无 MMU 直访物理地址更快！而 B（强安全隔离 + 权限保护 R/W/X）、D（化零为整消物理外部碎片）、A（按需加载、COW、共享库省 RAM）全都是虚拟内存的三大王牌价值。"
    },
    {
      "id": "v2-os-vmm-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "多级页表",
        "虚拟内存",
        "内存占用",
        "计算推演"
      ],
      "question": "32 位 Linux 系统按 4KB（`2^12` 字节）分页，整个 4GB 虚拟空间共有 `2^20`（约 100 万）个页。如果采用**单级扁平页表**（每项 4 字节），每个进程必须连续占用 4MB 内存存页表；改用**二级页表（页目录 + 页表）**后，一个只用了几 MB 内存的小进程为何只需几十 KB 就能存完页表？",
      "options": [
        {
          "key": "A",
          "text": "二级页表通过硬件压缩算法把每个页表项从 4 字节缩减成 1 比特，因此总页表体积无条件缩小 32 倍"
        },
        {
          "key": "B",
          "text": "二级页表会把内存分页的默认页框大小从 4KB 强行扩大到 16MB，通过大幅减少页面总数来节省空间"
        },
        {
          "key": "C",
          "text": "二级页表会把全系统所有用户进程强制合并到同一张全局共享页表中，从而彻底省去了各自独立的页表空间"
        },
        {
          "key": "D",
          "text": "仅需常驻 4KB 顶级页目录，未使用的虚拟区间无需分配二级页表，且各二级页表可分散存放不必物理连续"
        }
      ],
      "answer": "D",
      "explanation": "把单级页表和多级页表对比得一清二楚：绝大多数进程在 4GB 虚拟空间里只零星用了一小块代码段、堆和栈，99% 的虚拟地址都是空洞！单级页表必须为全部 100 万个槽位提前把整块连续的 **4MB** 物理内存全部占死（开 100 个进程光页表就白吞 400MB 内存！）；而**多级页表是按需稀疏建表**——顶层页目录仅占 4KB（1024 项），哪 4MB 虚拟空间用到了才为它分配一张 4KB 二级页表，没用到的目录项直接标为空，整个小进程只花十几 KB 页表内存（时间换空间，再靠 TLB 把多级查表的时间赚回来）！"
    },
    {
      "id": "v2-os-vmm-3",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "TLB",
        "快表",
        "上下文切换",
        "页表"
      ],
      "question": "关于 MMU 内部的 **TLB（Translation Lookaside Buffer，页表快表）**，下列说法准确的是？",
      "options": [
        {
          "key": "A",
          "text": "访存发生 TLB 未命中（TLB Miss）即代表程序解引用了非法空指针，内核会立刻发送 `SIGSEGV` 终止该进程"
        },
        {
          "key": "B",
          "text": "TLB 专门用于缓存最近刚执行过的 C 语言函数机器指令与循环体，其硬件功能和处理器指令缓存 I-Cache 完全相同"
        },
        {
          "key": "C",
          "text": "只要芯片 MMU 硬件开启了 TLB 快表，操作系统就不再需要在主存中维护任何多级页表，所有映射全由 TLB 存完"
        },
        {
          "key": "D",
          "text": "TLB 是缓存近期“虚拟页号→物理页框号”映射的高速快表；切换进程页表时（若无 ASID）常需冲刷导致短暂降速"
        }
      ],
      "answer": "D",
      "explanation": "把 **TLB Miss**、**Cache Miss** 和 **Page Fault（缺页中断）** 这三层容易混的概念彻底理清：\n1. **TLB Miss**：快表里没缓存这个虚拟页的翻译 → 硬件（或软件）去主存查多级页表把映射填进 TLB（正常开销，绝不是崩溃！故 A 错）；\n2. **Page Fault（缺页中断）**：查完多级页表发现该页表项有效位 `P=0`（尚未分配物理页、或页被换出、或触发 COW 只读写）→ 陷入内核分配/加载物理页（若访问的是非法未映射地址如 `NULL`，才发 `SIGSEGV`！）；\n3. **Cache Miss**：已经拿到了物理地址，但数据不在 L1/L2 Cache 里 → 去 DDR 拉一条 Cache Line。"
    },
    {
      "id": "v2-os-pgf-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "缺页中断",
        "软缺页",
        "硬缺页",
        "按需分页"
      ],
      "question": "在 Linux 中调用 `malloc(10 * 1024 * 1024)` 申请 10MB 内存，如果只申请但**还没有读写**这片内存，观察系统物理内存（RSS）几乎没有增长；直到程序真正往里写入数据时，物理内存才一页一页涨起来。这背后依赖的内核机制是？",
      "options": [
        {
          "key": "A",
          "text": "按需分页：`malloc` 仅登记虚拟区间（VMA），首次真实读写触发软缺页中断时内核才分配物理页并建映射"
        },
        {
          "key": "B",
          "text": "预换出机制：`malloc` 会先把这 10MB 全零数据直接写入硬盘 Swap 分区，等真正读写时再换入物理内存"
        },
        {
          "key": "C",
          "text": "死代码消除：Linux 编译器在编译期检测到这 10MB 尚未被读写，自动将整条 `malloc` 调用彻底优化删除"
        },
        {
          "key": "D",
          "text": "异常捕获分配：首次写入未分配区域会触发 `SIGSEGV` 信号，由 glibc 捕获后再临时向内核补申请物理页"
        }
      ],
      "answer": "A",
      "explanation": "理解 Linux 虚拟内存的“**画大饼（Lazy Allocation）**”哲学，后面的 `1G 内存能否 malloc(1.2G)` 直接秒懂！`malloc`/`mmap` 申请大内存时，内核仅仅在进程的 `mm_struct` 红黑树里登记了一段虚拟地址区间（VMA），**一页物理 RAM 都没真给你**！直到你的代码真正去摸第 k 页内存，MMU 一查页表发现没映射，触发**缺页异常（Page Fault）**：内核核对这个地址落在合法 VMA 内，立刻从伙伴系统划出一页 4KB 物理内存（零填充）填进页表，然后让 CPU 重新执行刚才那条访存指令，一切天衣无缝！其中无需读磁盘的叫**软缺页（Minor Fault）**，需要从磁盘文件/Swap 读回的叫**硬缺页（Major Fault，极慢！）**。"
    },
    {
      "id": "v2-os-pgf-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "写时复制",
        "COW",
        "fork",
        "缺页中断"
      ],
      "question": "Linux 执行 `fork()` 创建子进程速度极快，核心依赖 **写时复制（Copy-On-Write, COW）**。关于 COW 机制的底层页表动作，完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "只有子进程尝试修改共享内存时才会触发页复制，若父进程先写入则会直接覆盖并改坏子进程看到的变量值"
        },
        {
          "key": "B",
          "text": "`fork()` 在调用瞬间就将父进程全部几百 MB 物理内存完整复制一份，只是后台改由 DMA 引擎搬运加快速度"
        },
        {
          "key": "C",
          "text": "`fork()` 仅复制页表并共享只读物理页；任一方尝试写入触发写保护缺页时，内核才拷贝该 4KB 页并恢复可写"
        },
        {
          "key": "D",
          "text": "写时复制虽然省去了 `fork()` 拷贝，但子进程紧接着调用 `exec()` 加载新程序时仍须先把父进程旧内存全拷一遍"
        }
      ],
      "answer": "C",
      "explanation": "把 `fork()`、页表只读位和缺页中断彻底连成一条线！传统 `fork()` 紧接着往往立刻调 `exec()` 把自己整个地址空间换成新程序（比如 shell 执行 `ls`），如果 `fork()` 时老老实实拷贝父进程几百 MB 内存，刚拷完下一微秒就被 `exec()` 全扔掉，纯纯白干！采用 **COW** 后：`fork()` 只抄一份轻量级页表，把父子双方的可写数据页表项**全部临时改成只读**，共用同一批物理页；**无论父还是子**（A 错！）谁先往某页写数据，MMU 立刻报写保护缺页异常 → 内核看物理页引用计数 > 1，才单单为这 1 页 4KB 拷贝新物理页、更新写方页表为可写，其余未改动的页永远共享！"
    },
    {
      "id": "v2-os-pgf-3",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "页面置换",
        "LRU",
        "抖动",
        "虚拟内存"
      ],
      "question": "当物理内存吃紧、需要将部分冷内存页换出到磁盘 Swap 时，操作系统会运行页面置换算法（如 OPT 最佳、FIFO 先进先出、**LRU 最近最久未使用**、Clock 时钟近似算法）。关于置换算法与“内存抖动（Thrashing）”，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "LRU 淘汰最久未访问页（工程常用 Clock/双链表近似）；若工作集远超物理内存引发频繁换页，系统会陷入抖动"
        },
        {
          "key": "B",
          "text": "OPT 最佳页面置换算法只需统计过去的历史访问频率即可在真实内核中 100% 精准实现，常用于 Linux 默认置换"
        },
        {
          "key": "C",
          "text": "内存抖动（Thrashing）是指 DDR 内存颗粒虚焊或供电不稳引起的引脚电平毛刺抖动，属于纯硬件故障"
        },
        {
          "key": "D",
          "text": "FIFO 先进先出算法的命中率永远严格优于 LRU，且给进程分配的物理页框数越多，其缺页率绝对不会上升"
        }
      ],
      "answer": "A",
      "explanation": "记住几个经典八股考点：① **OPT（最佳置换）** 需要预知未来谁最晚被用到，无法真实实现（B 错），只作理论天花板标尺；② **FIFO** 存在著名的 **Belady 异常**——给的物理页框反而多了，缺页次数居然反升（D 错）；③ 真实 Linux 内核采用改进的 **Active / Inactive 双 LRU 链表**（近似 Clock/二次机会），平衡命中率与硬件开销；④ **抖动（Thrashing）**：物理内存严重不足，刚把页 A 换出磁盘、下一微秒又缺页把页 A 换进来踢走页 B，CPU 99% 时间全耗在磁盘 I/O 换页上，整机彻底卡死！"
    },
    {
      "id": "v2-os-brk-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "malloc",
        "brk",
        "mmap",
        "系统调用"
      ],
      "question": "在 Linux 下调用 glibc 的 `malloc()` 申请内存时，底层根据申请大小（默认阈值 **`128 KB`**）会分别调用哪两种内核系统调用？`free()` 时归还物理内存的行为有何差异？",
      "options": [
        {
          "key": "A",
          "text": "<128KB 走 `mmap` 映射独立小页，≥128KB 走 `brk` 推高堆顶，因为 `brk` 更适合跨文件映射磁盘上的大体积文件"
        },
        {
          "key": "B",
          "text": "`malloc` 与 `free` 完全在纯用户态预留静态数组中完成，进程从启动运行到退出永远不会触发任何内核内存系统调用"
        },
        {
          "key": "C",
          "text": "无论申请 16 字节还是 100MB，`malloc` 每次都会直接调 `mmap` 申请独立匿名页并在 `free` 时立即 `munmap` 归还"
        },
        {
          "key": "D",
          "text": "<128KB 走 `brk` 推堆顶，`free` 后常留 glibc 缓存复用；≥128KB 走 `mmap`，`free` 立刻还内核"
        }
      ],
      "answer": "D",
      "explanation": "200 页 PDF《操作系统篇》第 34 题核心原理！如果每次 `malloc(32)` 都去调内核 `mmap` 分配一整页 4KB，又浪费空间又狂切内核态；所以 glibc（ptmalloc）做了一层精明的用户态内存池：\n- **小块（`< 128KB`）**：走 **`brk()`** 往高地址推高堆顶，拿一大块回来切碎给应用；`free()` 时只要堆顶还有高地址块占着，就不立刻收缩归还操作系统，而是挂进 glibc 的 fastbin/unsorted bin 留给下次 `malloc` 秒分配（避免反复缺页和切内核，但若堆顶长期被一个小块钉死就会导致“明明 `free` 了内存却不降”的内存空洞！）；\n- **大块（`≥ 128KB`）**：直接走 **`mmap()`** 在文件映射区单独开一片，`free()` 时立刻 `munmap()` 干脆利落还给内核，彻底避免大块在堆里制造巨型碎片！"
    },
    {
      "id": "v2-os-brk-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "malloc",
        "虚拟内存",
        "1G内存申请1.2G",
        "OOM"
      ],
      "question": "大厂面试灵魂原题（200 页 PDF 内存篇第 11 题）：“在一台只有 **1 GB 物理内存** 的 32 位 / 64 位 Linux 机器上，能否成功调用 `malloc(1.2 * 1024 * 1024 * 1024)` 申请 **1.2 GB** 内存（不返回 NULL）？”最严谨的回答是？",
      "options": [
        {
          "key": "A",
          "text": "可以成功且能把全部 1.2GB 数据完整写满并常驻物理内存中，哪怕系统完全未开启任何磁盘 Swap 交换分区"
        },
        {
          "key": "B",
          "text": "可返回非空指针：`malloc` 申请的是虚拟地址空间而非立即占满 RAM，但实际写入页数超出 RAM+Swap 会触发 OOM"
        },
        {
          "key": "C",
          "text": "绝对不可能成功：只要申请字节数超过机器实际装配的物理 RAM 总容量，`malloc` 在调用瞬间就会直接返回 `NULL`"
        },
        {
          "key": "D",
          "text": "只有在 32 位 Linux 上能成功，64 位 Linux 内核默认限制单个用户态进程最多只能 `malloc` 512MB 堆空间"
        }
      ],
      "answer": "B",
      "explanation": "把前面刚学透的“按需分页”直接拿出来降维解答这道名题！关键拆成两步回答，面试官必给满分：\n1. **`malloc(1.2G)` 这一刻能不能成功（返回非 NULL）？** 能！在允许过量提交的 Linux 配置下（如 `vm.overcommit_memory=1`，或默认启发式 `=0` 且配合 Swap 时），`malloc` 只在虚拟地址空间划一块 1.2GB 的 VMA（32 位用户空间 3GB 装得下 1.2GB，64 位 128TB 更是绰绰有余），物理内存还没动！\n2. **后面真往这 1.2GB 里写数据会怎样？** 写到哪页才缺页分配哪页物理 RAM；如果开了足够大的 Swap 分区，冷页可以换出到磁盘撑过 1.2GB（只是变慢）；如果**没开 Swap** 且你真把超过 1GB 的页全写了一遍，物理内存耗尽瞬间内核 **OOM Killer** 就会跳出来一刀把进程杀掉（`SIGKILL`）！"
    },
    {
      "id": "v2-os-brk-3",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "内存泄漏",
        "Valgrind",
        "ASan",
        "排查工具"
      ],
      "question": "在开发 Linux 嵌入式 C/C++ 应用时，怀疑程序跑久了存在动态内存泄漏（Memory Leak）或堆越界写。下列哪组开发期检测工具定位最精准？",
      "options": [
        {
          "key": "A",
          "text": "编译期开 ASan（`-fsanitize=address`）或运行期用 Valgrind，可精确报告泄漏与堆越界的文件行号"
        },
        {
          "key": "B",
          "text": "反复执行 `ls -lh` 观察磁盘上可执行 ELF 文件的字节体积，只要文件持续增大即可精确定位堆内存泄漏"
        },
        {
          "key": "C",
          "text": "Linux 下没有面向 C/C++ 的自动化内存越界与泄漏检测工具，工程上只能靠人工逐行统计 `malloc` 与 `free`"
        },
        {
          "key": "D",
          "text": "开启 GCC 最高优化级别 `-O3` 编译选项，编译器会在词法分析阶段自动检测并为遗漏 `free` 的指针补全释放"
        }
      ],
      "answer": "A",
      "explanation": "学会用现代化工具排查 C 内存问题能省掉 90% 的通宵调试：**ASan（`-fsanitize=address -g`）** 在 PC/WSL2/Linux 板上性能开销仅约 2 倍，一旦发生堆越界、栈越界、释放后使用（Use-After-Free）或退出时存在未释放泄漏，瞬间打印完整彩色调用栈精确到行号！**Valgrind** 无需重新编译即可做深度检查（适合在 x86 WSL2 仿真阶段跑，运行慢约 10~20 倍）；在资源极紧的嵌入式板端，则可采用 `mtrace` 或宏替换 `malloc/free` 记录分配表定期打印净增长！"
    },
    {
      "id": "v2-os-frk-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "僵尸进程",
        "孤儿进程",
        "waitpid",
        "fork"
      ],
      "question": "关于 Linux 中的 **僵尸进程（Zombie）** 与 **孤儿进程（Orphan）** 的成因、危害与处理方式，完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "僵尸进程退出后仍牢牢占着全部几百 MB 堆内存与已打开文件描述符，并持续在后台满载消耗 100% CPU 算力"
        },
        {
          "key": "B",
          "text": "子先退而父未 `wait` 收 PCB 成僵尸（耗尽 PID）；父先退留活子成孤儿，过继 `init` 领养无害"
        },
        {
          "key": "C",
          "text": "发现僵尸进程后，运维人员只需执行 `kill -9 <僵尸PID>` 发送强制终止信号，即可立刻将其从进程表中彻底清除"
        },
        {
          "key": "D",
          "text": "孤儿进程会持续泄漏系统全部物理内存且无法被任何进程回收，僵尸进程则会自动被 PID 1 的 `init` 进程秒级清理"
        }
      ],
      "answer": "B",
      "explanation": "把僵尸进程和孤儿进程彻底记牢，特别留意 **C 和 A 两个超级经典面试追问陷阱**：\n- 进程一退出，内核立刻就释放了它所有的堆/栈/代码内存和文件描述符（故 A 错），唯一留下的是进程控制块 `task_struct`（存着 PID、退出状态码和 CPU 统计），等着父进程调用 `wait()`/`waitpid()` 来看一眼“儿子是怎么死的”！\n- **为什么 `kill -9` 杀不死僵尸进程（C 错）？** 因为它早就已经死了，你没法再杀一具尸体！消除僵尸进程只有两条路：① 治本——父进程注册 `SIGCHLD` 信号处理器，在里面用 `while (waitpid(-1, NULL, WNOHANG) > 0);` 非阻塞循环收尸（或设 `SIGCHLD` 为 `SIG_IGN`）；② 救急——杀掉那个不管收尸的**父进程**，僵尸瞬间变孤儿过继给 PID 1 `init/systemd` 立刻被收尸清理！"
    },
    {
      "id": "v2-os-frk-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "fork",
        "vfork",
        "exec",
        "返回值"
      ],
      "question": "在 Linux 中调用 `pid_t pid = fork();` 成功后，以及对比 `fork()` 与 `vfork()`，下列说法完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "调用 `exec()` 系列函数加载新程序成功后，会额外创建一个全新 PID 的孙进程运行，原进程紧接着执行 `exec()` 下一行"
        },
        {
          "key": "B",
          "text": "`fork()` 返回两次（父得子 PID、子得 0）；`vfork()` 借父空间并阻塞父直到子调 `exec`/`_exit`"
        },
        {
          "key": "C",
          "text": "`fork()` 在父进程中返回 `0` 表示子进程创建成功，在子进程中返回父进程的 PID（`> 0`）以便子进程向父进程通信"
        },
        {
          "key": "D",
          "text": "`vfork()` 创建的子进程可安全修改父进程栈上的局部变量，并直接执行 `return 0;` 从 `main` 函数正常返回退出"
        }
      ],
      "answer": "B",
      "explanation": "三个核心概念一次串烧：\n1. **`fork()` 返回值**：父进程拿孩子 PID（`>0`，不然父亲生了十个娃怎么知道谁是谁？）、子进程拿 `0`（孩子想知道爹是谁调 `getppid()` 就行），失败返回 `-1`；\n2. **`vfork()` 大坑（D 错）**：`vfork()` 是早期无 COW 时代的产物，子进程直接共享父进程地址空间和栈！如果子进程敢 `return` 退栈，就把父进程的栈帧给破坏踩烂了，所以 `vfork` 后子进程**绝不能 `return` 也不能调 `exit()`**，只能立刻 `exec()` 或 `_exit()`！（现代带 COW 的 Linux 基本直接用 `fork()` 或 `posix_spawn()`）；\n3. **`exec()` 族（A 错）**：`exec` **不创建新进程、PID 不变**，而是直接把当前进程的代码段/数据段/堆栈全换成新程序从头跑，只有失败时才会返回继续跑下一行！"
    },
    {
      "id": "v2-os-frk-3",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "fork",
        "循环",
        "进程数计算",
        "代码推演"
      ],
      "question": "在 Linux 中运行下面这段经典笔试代码（注意 `printf` 里**带了 `\\n`** 换行符，终端行缓冲立即刷新），总共会在屏幕上打印出多少个 `-`？\n```c\nfor (int i = 0; i < 2; i++) {\n    fork();\n    printf(\"-\\n\");\n}\n```",
      "options": [
        {
          "key": "A",
          "text": "`4` 个"
        },
        {
          "key": "B",
          "text": "`2` 个"
        },
        {
          "key": "C",
          "text": "`8` 个"
        },
        {
          "key": "D",
          "text": "`6` 个"
        }
      ],
      "answer": "D",
      "explanation": "大厂笔试常客，画一棵 2 层的进程树 5 秒必对：\n- **`i = 0`**：原来的 1 个进程执行 `fork()` 裂变成 **2 个进程**，这 2 个进程各自执行 `printf(\"-\\n\")`（立即刷新输出！）→ 本轮打印 **2 个**；\n- **`i = 1`**：这 2 个进程各自再执行一次 `fork()`，裂变成 **4 个进程**，这 4 个进程各自执行 `printf(\"-\\n\")` → 本轮打印 **4 个**；\n- 两轮合计：`2 + 4 = 6` 个！\n\n顺带联动前面 C 语言的 `stdout` 缓冲大招：**如果把 `printf(\"-\\n\")` 里的 `\\n` 去掉写成 `printf(\"-\")`**，第一轮两个进程各自在缓冲区里憋着 1 个 `\"-\"` 没吐出去，第二轮 `fork()` 时又被复制给了新子进程——最终 4 个进程每个进程缓冲里都攒着 `2` 个 `\"-\"`，退出时一共会吐出 **`4 × 2 = 8` 个**（也就是 C 选项的陷阱由来）！"
    },
    {
      "id": "v2-os-bhf-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "顶半部",
        "底半部",
        "中断拆分",
        "Linux内核"
      ],
      "question": "在 Linux 内核驱动和复杂嵌入式系统中，处理硬件中断时为什么要把中断服务拆分成 **顶半部（Top Half / 硬中断）** 与 **底半部（Bottom Half）**？",
      "options": [
        {
          "key": "A",
          "text": "顶半部专门用于处理外设硬件的数据发送（TX），底半部专门用于处理数据接收（RX），以此实现全双工拆分"
        },
        {
          "key": "B",
          "text": "硬中断屏蔽同线中断且不可抢占，顶半部仅做极短清标志/取数并调度底半部，耗时解析推迟到底半部开中断执行"
        },
        {
          "key": "C",
          "text": "因为中断顶半部运行在用户态权限级别、底半部才运行在内核态，必须拆成两半才能安全读写外设物理寄存器"
        },
        {
          "key": "D",
          "text": "因为 Linux 内核规定硬中断顶半部只允许用纯汇编编写，必须拆出底半部后才能使用标准 C 语言编写驱动逻辑"
        }
      ],
      "answer": "B",
      "explanation": "你会发现 Linux 的“顶半部 + 底半部”和你刚在 STM32 + FreeRTOS 里写的 **“DMA 完成 ISR 里只调 `xSemaphoreGiveFromISR`（顶半部），把耗时刷屏/JSON 解析丢给后台任务（底半部）”** 本质上是完全一模一样的架构思想！硬中断里多逗留 1 毫秒，别的急迫外设中断就被憋死 1 毫秒；快进快出登记完事立刻退出硬中断，把脏活累活留给底半部开着中断从容处理！"
    },
    {
      "id": "v2-os-bhf-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "软中断",
        "tasklet",
        "workqueue",
        "中断睡眠"
      ],
      "question": "Linux 内核提供了三种主流底半部机制：**软中断（SoftIRQ）**、**Tasklet**、**工作队列（Workqueue）**（外加中断线程化 `request_threaded_irq`）。如果驱动在底半部里**必须调用可能引发睡眠的函数**（如获取 `mutex`、调用 `msleep()` 或做阻塞 I2C 传感器读取），只能选用哪一种？",
      "options": [
        {
          "key": "A",
          "text": "软中断（SoftIRQ）：软中断在内核中调度优先级最低且支持无限期阻塞等待，最适合直接读写慢速 I2C 传感器"
        },
        {
          "key": "B",
          "text": "工作队列（Workqueue）或中断线程化：运行在内核线程进程上下文允许睡眠；SoftIRQ 与 Tasklet 属原子上下文严禁睡眠"
        },
        {
          "key": "C",
          "text": "Tasklet：因为 Tasklet 支持动态注册分配，运行在普通用户进程上下文中，可以随意调用 `msleep()` 与 `mutex_lock()`"
        },
        {
          "key": "D",
          "text": "Linux 提供的三种底半部机制全都运行在不可调度的硬件中断上下文中，均严禁调用任何可能引起睡眠的内核函数"
        }
      ],
      "answer": "B",
      "explanation": "Linux 驱动面试第一必考对比表，一锤定音记住能否睡眠：\n- **SoftIRQ（软中断）**：编译期静态注册（如网络收发、定时器），可多核同时并发跑，**处于中断上下文，严禁睡眠**；\n- **Tasklet**：基于 SoftIRQ 封装（更易用），同一种 Tasklet 保证不会在多核上同时重入，**仍处于中断上下文，严禁睡眠**（新内核正逐步劝退）；\n- **Workqueue（工作队列）& 中断线程化（`request_threaded_irq`）**：真正交给内核线程 `kworker` / 专属中断线程去跑，处于**进程上下文，允许睡眠、允许拿 `mutex`、允许阻塞等 I2C/SPI 传输**！所以写 I2C/SPI 传感器 Linux 驱动的中断处理，**首选 `request_threaded_irq` 或 `workqueue`**！"
    },
    {
      "id": "v2-os-bhf-3",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "中断上下文",
        "睡眠",
        "内核崩溃",
        "scheduling while atomic"
      ],
      "question": "在 Linux 内核硬中断或 Tasklet（原子上下文）里，如果不小心调用了会导致睡眠的函数（如 `kmalloc(..., GFP_KERNEL)` 或 `mutex_lock()`），内核立刻报 `BUG: scheduling while atomic` 甚至宕机。为什么中断上下文绝对不能睡眠？",
      "options": [
        {
          "key": "A",
          "text": "中断上下文不属于任何独立进程，没有 `task_struct` 供调度器挂起和唤醒，强行切走会让被借壳的无辜进程卡死"
        },
        {
          "key": "B",
          "text": "因为 Linux 内核规定只有使用 C++ 协程框架编写的驱动才允许在中断中睡眠，纯 C 语言驱动不支持中断睡眠"
        },
        {
          "key": "C",
          "text": "中断上下文里其实可以安全调用睡眠函数，内核打印 `scheduling while atomic` 仅是提醒优化性能的普通告警"
        },
        {
          "key": "D",
          "text": "因为硬件中断处理期间 CPU 的全局硬件定时器会被物理断电停止计数，线程一旦睡眠后将永远无法被定时闹钟唤醒"
        }
      ],
      "answer": "A",
      "explanation": "把原理想通就绝不会忘：操作系统调度器调度的基本对象是**进程/线程（有自己的 `task_struct` 和独立内核栈）**。当硬件中断突然打断当前正在跑的某个无辜进程 P 时，ISR 只是临时借 CPU 跑一下，**它自己根本没有 `task_struct`**！如果 ISR 里调了 `schedule()` 去睡觉，调度器把谁挂起？怎么再把一个没有控制块的中断给唤醒回来？系统状态当场乱套崩溃！所以中断上下文申请内核内存只能传 **`GFP_ATOMIC`**（绝不睡眠，内存不够宁可立刻返回 `NULL`），加锁只能用 **`spin_lock`** 而绝不能用会睡眠的 `mutex`！"
    },
    {
      "id": "v2-os-sys-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "用户态",
        "内核态",
        "系统调用",
        "特权级"
      ],
      "question": "Linux 将运行权限划分为用户态（ARM EL0 / x86 Ring 3）和内核态（ARM EL1 / x86 Ring 0）。应用程序正常执行中，哪 **三种** 唯一合法的硬件途径会触发 CPU 从用户态陷入内核态？",
      "options": [
        {
          "key": "A",
          "text": "调用普通 C 标准库函数 `strlen()`、执行 `for` 循环迭代超过 1000 次、在栈上读写局部 `int` 变量触发保护"
        },
        {
          "key": "B",
          "text": "只有程序触发段错误崩溃时才会陷入内核态，正常调用 `read()`/`write()` 读写文件全部在纯用户态由 glibc 完成"
        },
        {
          "key": "C",
          "text": "系统调用（主动执行 `SVC`/`syscall`）、硬件异常（如缺页、除零、非法指令）、外部设备中断（时钟、网卡、串口 IRQ）"
        },
        {
          "key": "D",
          "text": "应用程序只需在用户态代码里直接修改 CPU 特权控制寄存器把 EL0 切为 EL1，即可随时主动进入内核态"
        }
      ],
      "answer": "C",
      "explanation": "200 页 PDF《操作系统篇》第 32 题核心考点！三大入口合称“陷入内核的三扇门”：① **主动门（系统调用）**：用户态调 `open/read/write/fork`，glibc 封装好系统调用号执行 `SVC`（ARM）/`syscall`（x86）陷入内核；② **被动故障门（异常）**：缺页、除零、未对齐等同步异常；③ **外部异步门（外设中断）**：网卡收包、定时器滴答、按键中断。注意调用 `strlen()`、`sin()` 这些纯计算库函数**绝不切内核态**，而 `printf()` 在缓冲满刷盘时才会底层触发 `write()` 系统调用切内核态！"
    },
    {
      "id": "v2-os-sys-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "系统调用",
        "切换开销",
        "批量IO",
        "性能优化"
      ],
      "question": "把 1MB 数据写入一个 Linux 文件时，对比“循环 1048576 次，每次调用 `write(fd, &byte, 1)` 写 1 字节”与“先攒进 4KB 用户缓冲区，循环 256 次调用 `write(fd, buf, 4096)`”，后者比前者快上百倍。最核心的原因是？",
      "options": [
        {
          "key": "A",
          "text": "每次 `write()` 都涉及用户态↔内核态特权切换、保存现场与权限校验；攒批将百万次系统调用切换压减至 256 次"
        },
        {
          "key": "B",
          "text": "因为单次 `write(fd, buf, 4096)` 达到页对齐大小后无需陷入内核态，可直接从用户态写入物理磁盘扇区"
        },
        {
          "key": "C",
          "text": "Linux 内核的 `write()` 系统调用检测到传入长度为 1 字节时会自动强制休眠 1 毫秒，以防单字节写入磨损磁盘"
        },
        {
          "key": "D",
          "text": "1 字节单次写入在内核驱动里默认退化为低速 9600bps 串行协议，只有满 4096 字节写入才会启用高速总线"
        }
      ],
      "answer": "A",
      "explanation": "这也是 C 标准库 `stdio`（`fwrite`/`printf`）为什么要在用户态给你套一层默认 4KB/8KB 缓冲区的根本原因！单次系统调用虽只要几百纳秒，但乘以 100 万次就是几百毫秒的纯切换浪费；在用户态攒成 4KB 一批再进一次内核态，直接省掉 99.97% 的态切换开销！写嵌入式 Linux 串口/SPI/磁盘日志落盘程序时，学会做用户态批量攒包（同时做好崩溃前 `fflush`/`fsync`），吞吐率瞬间跃升！"
    },
    {
      "id": "v2-os-sys-3",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "上下文切换",
        "进程切换",
        "线程切换",
        "TLB"
      ],
      "question": "同属内核态调度，为什么 **不同进程之间的切换** 明显比 **同一进程内不同线程之间的切换** 代价高得多？",
      "options": [
        {
          "key": "A",
          "text": "因为每次不同进程之间切换时，内核都必须把旧进程全部几百 MB 堆内存换出到磁盘后再把新进程数据读入内存"
        },
        {
          "key": "B",
          "text": "因为同一进程内的线程切换由硬件自动完成，完全不需要保存或恢复 CPU 的程序计数器 `PC` 与当前栈指针 `SP`"
        },
        {
          "key": "C",
          "text": "因为 Linux 调度器每次执行进程切换前，都必须先关闭全局中断并把全系统外设中断控制器重新初始化一遍"
        },
        {
          "key": "D",
          "text": "线程切换只需保存恢复寄存器和栈指针；进程切换还须更换页表基址（CR3/TTBR0），常致 TLB 失效与 Cache 失冷"
        }
      ],
      "answer": "D",
      "explanation": "把页表、TLB、Cache 全串起来回答这道面试经典追问：同一进程内的两个线程共享同一份虚拟地址空间和同一张页表，切换时不需要改页表基址寄存器，TLB 快表和共享数据 Cache 几乎全是热的！而切换到**另一个进程**时，必须换上新进程的页表基址，原有的地址翻译快表（TLB）瞬间作废（在未用 ASID/PCID 或冲突时），新进程刚上来的一段时间疯狂 TLB Miss + Cache Miss，这才是进程切换真正的隐形性能大头！"
    },
    {
      "id": "v2-os-cnd-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "条件变量",
        "虚假唤醒",
        "pthread_cond_wait",
        "while循环"
      ],
      "question": "使用 POSIX 条件变量编写生产者-消费者模型时，经典写法必须把 `pthread_cond_wait(&cond, &mtx)` 放进 **`while (queue_empty())`** 循环里，而严禁写成 **`if (queue_empty())`**。最根本的两个原因是？",
      "options": [
        {
          "key": "A",
          "text": "因为 C 语言编译器与 POSIX 头文件语法规定 `pthread_cond_wait` 只能紧跟 `while` 调用，写在 `if` 里会报语法错"
        },
        {
          "key": "B",
          "text": "因为 `pthread_cond_wait` 在进入阻塞等待前不会自动释放互斥锁 `mtx`，必须依靠 `while` 循环反复解锁并重新抢锁"
        },
        {
          "key": "C",
          "text": "使用 `while` 循环可以让消费者线程在队列为空时不进入阻塞睡眠，而是原地高频自旋轮询以把响应延迟降到最低"
        },
        {
          "key": "D",
          "text": "底层可能发生虚假唤醒（Spurious Wakeup），且醒来重抢锁期间数据可能已被其他消费者拿走，须用 `while` 复检"
        }
      ],
      "answer": "D",
      "explanation": "多线程并发面试 100% 必考细节！顺便把 `pthread_cond_wait(&cond, &mtx)` 内部干的三件原子连贯动作背熟：① 调用前你必须先持有 `mtx` → ② `cond_wait` 内部**原子地释放 `mtx` 并让线程进入阻塞睡眠**（防“查完条件还没睡着就被生产者 signal 错过唤醒”的丢失唤醒 Bug！）→ ③ 被唤醒返回前，它又**自动重新把 `mtx` 抢回来**！但在被唤醒到重新抢到 `mtx` 的间隙，或者遇到系统底层虚假唤醒，队列很可能又是空的！如果用 `if`，醒来不复检直接 `pop()` 空队列当场崩溃；用 `while` 复检，发现空就老老实实再睡回去，万无一失！"
    },
    {
      "id": "v2-os-cnd-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "条件变量",
        "signal",
        "broadcast",
        "惊群效应"
      ],
      "question": "对比条件变量的 **`pthread_cond_signal()`** 与 **`pthread_cond_broadcast()`**，下列说法准确的是？",
      "options": [
        {
          "key": "A",
          "text": "`signal` 会持久记住这次唤醒信号，即使当前没有任何线程在等待，3 分钟后才调 `cond_wait` 的线程仍会立刻返回"
        },
        {
          "key": "B",
          "text": "`broadcast` 唤醒的全部等待线程会绕过关联互斥锁 `mtx` 的保护，在同一时刻直接并行进入临界区读取共享队列"
        },
        {
          "key": "C",
          "text": "`signal` 只能向当前执行线程自己发送条件满足通知，只有调用 `broadcast` 才能唤醒同一进程内正在等待的其他线程"
        },
        {
          "key": "D",
          "text": "`signal` 至少唤醒 1 个等待线程（防惊群）；`broadcast` 唤醒全部等待线程（适合全局退出通知，但易引发争锁惊群）"
        }
      ],
      "answer": "D",
      "explanation": "特别留意 **A 选项是条件变量和信号量最易混淆的坑**：信号量内部有计数器，先 `post` 再 `wait` 不会丢；而**条件变量本身没有状态计数器**，发 `signal` 时如果没有人在 `cond_wait`，这次通知就直接随风消散了（所以条件变量必须配一个受 `mtx` 保护的共享状态变量（谓词，如 `count > 0`） 一起用！）。生产 1 条消息用 `signal` 只叫醒 1 个消费者干活最省事；通知全部工作线程“系统要关机退出了”才用 `broadcast` 全员叫醒！"
    },
    {
      "id": "v2-os-sig-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "信号",
        "SIGKILL",
        "SIGSTOP",
        "Linux信号"
      ],
      "question": "关于 Linux 进程信号（Signal）机制，下列哪两个信号在内核中被硬性规定**绝对不能被进程捕获、阻塞或忽略**？",
      "options": [
        {
          "key": "A",
          "text": "`SIGINT`（2，Ctrl+C）和 `SIGTERM`（15，温和终止请求）"
        },
        {
          "key": "B",
          "text": "`SIGUSR1` 和 `SIGUSR2`（用户自定义信号）"
        },
        {
          "key": "C",
          "text": "`SIGKILL`（9，强制终止）和 `SIGSTOP`（19，强制暂停）"
        },
        {
          "key": "D",
          "text": "`SIGSEGV`（11，段错误）和 `SIGPIPE`（13，管道破裂）"
        }
      ],
      "answer": "C",
      "explanation": "内核必须给自己和管理员留两张“最高强制执行牌”：**`SIGKILL`（`kill -9`）** 和 **`SIGSTOP`**，谁也拦不住、谁也忽略不了！而 **`SIGTERM`（默认 `kill <pid>`）** 和 **`SIGINT`（Ctrl+C）** 都是可以被程序注册 `sigaction()` 捕获的——优雅的嵌入式 Linux 服务都会捕获 `SIGTERM`/`SIGINT`，置位一个 `volatile sig_atomic_t g_quit = 1;` 标志，让主循环干净刷盘、关闭串口/传感器、释放资源后再退出！"
    },
    {
      "id": "v2-os-sig-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "信号处理函数",
        "异步信号安全",
        "可重入",
        "死锁"
      ],
      "question": "在 Linux 进程注册的 `SIGINT` 信号处理函数（Signal Handler）内部，为什么严禁直接调用 `printf()`、`malloc()` 或获取普通互斥锁 `pthread_mutex_lock()`？",
      "options": [
        {
          "key": "A",
          "text": "因为信号处理函数被触发时内核只为其分配 16 字节微型临时栈，调用带参数的库函数必然立刻触发栈溢出崩溃"
        },
        {
          "key": "B",
          "text": "信号可能打断正持有 `malloc`/`stdout` 内部锁的主线程，Handler 再次调用这些非异步信号安全函数会致重入死锁或数据破坏"
        },
        {
          "key": "C",
          "text": "因为注册的信号处理函数是直接运行在 Linux 内核态特权级中的，链接阶段根本无法访问用户态 glibc 的 `printf` 与 `malloc`"
        },
        {
          "key": "D",
          "text": "因为 `printf()` 与 `malloc()` 在信号上下文执行时，会自动把当前 `SIGINT` 信号升级改写为 `SIGKILL` 强制杀死进程"
        }
      ],
      "answer": "B",
      "explanation": "完美呼应模块 1 的“可重入 vs 线程安全”！设想主线程正跑到 `malloc()` 内部刚刚锁上了 glibc 堆全局锁，啪一下用户按了 Ctrl+C 触发信号异步打断了主线程、跳进你的 Signal Handler——如果你在 Handler 里又调了 `printf()` 或 `malloc()`，它再去抢那把**正被自己主线程抓在手里没放的堆锁/stdout 锁**，当场原地永久死锁！POSIX 规定信号处理函数里**只能调用 Async-Signal-Safe（异步信号安全）函数**（如 `write()`、`_exit()`），最佳实战是在 Handler 里**只写一个 `volatile sig_atomic_t` 标志（或往 self-pipe/eventfd `write` 1 字节）立刻返回**，把善后全留给主循环！"
    },
    {
      "id": "v2-os-pip-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "管道",
        "SIGPIPE",
        "读写阻塞",
        "IPC"
      ],
      "question": "Linux 中两个进程通过匿名管道（Pipe）通信，关于管道读写端全部关闭后的默认边界行为，下列说法完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "写端全关且读空后 `read()` 返 `0`（EOF）；读端全关后 `write()` 触发 `SIGPIPE`（默认终止）"
        },
        {
          "key": "B",
          "text": "匿名管道允许父子进程在同一个文件描述符 `fd[0]` 上同时调用 `read()` 和 `write()`，无需双管道即可全双工通信"
        },
        {
          "key": "C",
          "text": "所有写端关闭后继续 `read()` 会永久阻塞死等新数据；所有读端关闭后继续 `write()` 则静默丢弃数据并返回正字节数"
        },
        {
          "key": "D",
          "text": "只要读端尚未关闭，往已写满的默认阻塞管道继续 `write()` 会自动覆盖管道环形缓冲区中最早写入的未读旧字节"
        }
      ],
      "answer": "A",
      "explanation": "记住这两条写网络 Socket 和管道必用的边界铁律：① **写端全关 → 读端读到 `0`（EOF）**，这就是接收方知道“对方发完关门了”的标准信号（如果父进程 `fork` 后忘了关自己多余的写端 `fd[1]`，子进程 `read` 就会傻等永远拿不到 EOF！）；② **读端全关 → 写端触发 `SIGPIPE` 默认秒杀进程！**（写 Linux TCP 服务器/客户端同样如此：对端早已断开你再连写两次 Socket 也会吃 `SIGPIPE` 莫名闪退，工程里程序开头必加 `signal(SIGPIPE, SIG_IGN);` 让 `write()` 温和返回 `-1` 且 `errno = EPIPE`！）。"
    },
    {
      "id": "v2-os-pip-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "命名管道",
        "FIFO",
        "mkfifo",
        "IPC"
      ],
      "question": "关于 Linux **命名管道（FIFO，由 `mkfifo` 创建）** 与匿名管道（`pipe`）的对比，下列说法准确的是？",
      "options": [
        {
          "key": "A",
          "text": "以默认阻塞模式只读 `open(fifo, O_RDONLY)` 时，即便尚无任何进程打开写端也会立即成功返回有效 `fd`"
        },
        {
          "key": "B",
          "text": "FIFO 在文件系统有路径名，可供无亲缘进程经 `open()` 通信，但其传输的数据仍驻留内核内存缓冲区不落磁盘"
        },
        {
          "key": "C",
          "text": "FIFO 支持像普通磁盘文件一样对其调用 `lseek()` 移动文件读写指针，允许多个进程随机前后跳转读取历史数据"
        },
        {
          "key": "D",
          "text": "FIFO 会把写入的每一字节都实时刷写进硬盘或 eMMC 持久化保存，因此吞吐速度比匿名管道慢上百倍"
        }
      ],
      "answer": "B",
      "explanation": "很多人看到 `ls -l` 里出现一个带 `p` 前缀的 FIFO 文件名就误以为它写硬盘（D 错）——其实文件名只是一个**供无亲缘进程找见彼此的门牌号（inode 入口）**，数据流照样纯在内核内存缓冲里飞，文件大小永远显示为 0！而且注意 **A 项的经典阻塞陷阱**：默认不带 `O_NONBLOCK` 时，如果只有读端 `open(O_RDONLY)` 而写端还没人 `open(O_WRONLY)`，读端会在 `open()` 这一步直接阻塞卡住直到写端来握手为止！另外管道/FIFO 都是流式 FIFO，不支持 `lseek()`（C 错）。"
    },
    {
      "id": "v2-os-shm-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "共享内存",
        "shm_open",
        "零拷贝",
        "内存映射"
      ],
      "question": "为什么说 Linux 共享内存（System V `shmget/shmat` 或 POSIX `shm_open + mmap`）的数据通信比管道和消息队列少两次数据拷贝？",
      "options": [
        {
          "key": "A",
          "text": "共享内存只在写入方进程正常退出时由内核统一拷贝同步一次，运行期间的修改默认不会实时对另一方进程可见"
        },
        {
          "key": "B",
          "text": "共享内存机制在内核中把两个独立进程合并成同一个 PID，直接通过 CPU 通用寄存器 R0~R3 高速搬运大块数据"
        },
        {
          "key": "C",
          "text": "共享内存底层借助网卡 DMA 硬件环回通道直接搬运跨进程数据，因此读写全过程完全不占用系统主存内存总线"
        },
        {
          "key": "D",
          "text": "管道/队列需“用户→内核→用户”拷贝 2 次；共享内存把同一物理页映射进双方虚拟空间，写入即彼此可见，0 次内核拷贝"
        }
      ],
      "answer": "D",
      "explanation": "把页表映射画面印在脑海里：进程 A 的虚拟地址 `0x7f100000` 和进程 B 的虚拟地址 `0x7f800000` 经过各自页表翻译，**指向了 DDR 物理内存里的同一批物理页框**！所以进程 A 往自己指针里写，物理 DDR 立刻就变了，进程 B 直接读自己的指针瞬间拿到（注意不同进程映射到的**虚拟地址数值可能不同**，所以**严禁在共享内存结构体里存放裸指针**，必须存相对共享内存首地址的整数**偏移量 offset**！）。"
    },
    {
      "id": "v2-os-shm-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "共享内存",
        "裸指针陷阱",
        "偏移量",
        "多进程"
      ],
      "question": "进程 A 和进程 B 映射了同一块 POSIX 共享内存，进程 A 往共享内存里构造了一个链表并把节点指针 `node->next = &shm_base[1]` 存了进去，结果进程 B 遍历 `node->next` 时直接触发 `SIGSEGV` 段错误崩溃！最根本的原因和标准解法是？",
      "options": [
        {
          "key": "A",
          "text": "只需在 `node->next` 字段前加上 `volatile` 关键字修饰，MMU 硬件就会自动把进程 A 的指针重映射到进程 B 的虚拟地址"
        },
        {
          "key": "B",
          "text": "同一共享内存映射到两进程的虚拟起始地址通常不同，A 的绝对指针在 B 中是野地址；应只存相对起点的整型偏移量"
        },
        {
          "key": "C",
          "text": "Linux 内核严格禁止在共享内存区域存放任何 C 语言结构体或链表节点，只允许用来读写纯 ASCII 文本字符串"
        },
        {
          "key": "D",
          "text": "进程 B 调用 `mmap` 映射这块共享内存时未传入 `PROT_EXEC` 可执行权限，因此无法正常解引用其中的链表指针"
        }
      ],
      "answer": "B",
      "explanation": "极其深刻且贴近实战的跨进程踩坑题！开启 ASLR（地址空间随机化）后，同一块共享内存映射到进程 A 可能落在 `0x7f01_0000`，映射到进程 B 可能落在 `0x7f98_0000`！进程 A 写进去的 `node->next = 0x7f01_0040` 在进程 B 的地址空间里根本是未映射空洞，一解引用立刻 `SIGSEGV`！标准工程做法：共享内存里绝对不放绝对指针，一律存 **`uint32_t next_offset`**（距离共享内存首地址的字节偏移）或**数组下标索引**（比如基于定长数组的 RingBuffer！）。"
    },
    {
      "id": "v2-os-mmp-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "mmap",
        "内存映射",
        "大文件读取",
        "驱动映射"
      ],
      "question": "关于 Linux 的 **`mmap()`** 系统调用的核心原理与典型嵌入式/系统应用场景，下列说法完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "使用 `MAP_PRIVATE` 私有映射修改内存页内容后，内核会自动将脏页异步回写到磁盘原始文件并同步给其他进程"
        },
        {
          "key": "B",
          "text": "将文件或设备内存（如 Framebuffer）映射到进程虚拟空间，可像数组读写并省去 `read/write` 内核拷贝"
        },
        {
          "key": "C",
          "text": "调用 `mmap()` 映射一个 1GB 大文件时，内核会在返回前把全部 1GB 内容一次性从磁盘预读进物理内存中常驻"
        },
        {
          "key": "D",
          "text": "`mmap()` 只能以只读权限映射普通磁盘文件，无法配合 Linux 字符设备驱动映射到 LCD 显存空间进行像素写入"
        }
      ],
      "answer": "B",
      "explanation": "嵌入式 Linux 里 `mmap` 到处都是：打开 `/dev/fb0` 屏幕显存设备后 `mmap()` 出来一个 `uint32_t *fb` 指针，直接往数组写像素屏幕就亮了（免去每帧 `write()` 拷贝！）；打开 `/dev/mem` 甚至能映射芯片外设物理寄存器。记住两个细节：① `mmap` 同样遵循**按需分页**（C 错，映射 1GB 文件瞬间完成，摸到哪页才缺页读哪页）；② **`MAP_SHARED`** 的修改会写回底层文件并被其他映射进程看到，而 **`MAP_PRIVATE`** 采用写时复制（COW），修改只影响自己进程绝不改脏原文件（A 错）！"
    },
    {
      "id": "v2-os-mmp-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "mmap",
        "SIGBUS",
        "文件截断",
        "边界异常"
      ],
      "question": "使用 `mmap()` 映射了一个普通磁盘文件后，如果在映射区间内访问超出了该文件当前实际末尾（甚至越过了文件末尾所在的 4KB 页，或者映射期间文件被其他进程截断成 0 字节），Linux 内核通常会向该进程发送什么信号？",
      "options": [
        {
          "key": "A",
          "text": "`SIGBUS`（总线错误信号）"
        },
        {
          "key": "B",
          "text": "`SIGPIPE`（管道破裂信号）"
        },
        {
          "key": "C",
          "text": "`SIGALRM`（定时器超时信号）"
        },
        {
          "key": "D",
          "text": "内核会自动透明把该文件在磁盘上无限扩容，绝不触发任何异常"
        }
      ],
      "answer": "A",
      "explanation": "区分 `SIGSEGV` 和 `SIGBUS` 的加分进阶题：访问根本没有合法虚拟内存映射的地址（如空指针或未分配的虚拟区间）触发 **`SIGSEGV`**；而虚拟地址本身在合法 `mmap` VMA 范围内，但底层对应的物理文件块已经不存在（比如映射一个 0 字节空文件忘了先 `ftruncate()` 扩大小就去写，或者文件被别人截短），内核无法把该页映射到有效文件块，立刻抛出 **`SIGBUS`**！所以用 `mmap` 写新创建文件时，第一步必须先 `ftruncate(fd, size)` 把文件撑够大小！"
    },
    {
      "id": "v2-os-tpl-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "线程池",
        "任务队列",
        "线程数估算",
        "并发架构"
      ],
      "question": "在高并发网络/网关服务中引入 **线程池（Thread Pool）**（由固定数量工作线程 + 阻塞任务队列组成），核心价值是什么？在 `N` 核 CPU 上如何粗略估算工作线程数量？",
      "options": [
        {
          "key": "A",
          "text": "CPU 密集型计算任务应配置 `100 × N` 个线程以打满算力，而阻塞频繁的 I/O 密集型任务只能配置 1 个单线程"
        },
        {
          "key": "B",
          "text": "工作线程数量越多系统并发吞吐一定线性越高，在 4 核嵌入式板上开 5000 个线程永远比开 8 个线程性能更好"
        },
        {
          "key": "C",
          "text": "复用线程降创建开销并限流防爆；CPU 密集型常配 `N` 或 `N+1` 线程，I/O 密集型可配 `2N` 或按阻塞比适当增大"
        },
        {
          "key": "D",
          "text": "线程池内预先创建的工作线程只能固定执行同一种死循环业务逻辑，无法在运行期动态派发不同类型的任务回调"
        }
      ],
      "answer": "C",
      "explanation": "记住这个极直观的估算逻辑：\n- **CPU 密集型**（加密、图像编码、算法计算）：线程基本不阻塞，开超过核心数 `N` 只会徒增无谓的上下文切换和 Cache 抖动，一般设 `N` 或 `N + 1`（留 1 个补缺页偶发停顿）；\n- **I/O 密集型**（发 HTTP、读写数据库/串口/慢速传感器）：线程 80% 时间都在阻塞等 I/O 不占 CPU，适当多开线程（如 `2N` 或 `N × (1 + 等待时间/计算时间)`）才能在线程 A 阻塞时立刻切线程 B 干活把 CPU 喂饱；\n- 开 5000 个线程（B 错）光线程栈就吃掉好几个 GB 内存，且调度切换直接把机器拖崩！"
    },
    {
      "id": "v2-os-tpl-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "线程池",
        "有界队列",
        "背压",
        "内存保护"
      ],
      "question": "设计生产级线程池的任务队列时，架构师通常要求采用 **有界队列（Bounded Queue，规定最大容量与满时拒绝/阻塞策略）** 而非无限增长的无界链表队列。最根本的工程防线考虑是？",
      "options": [
        {
          "key": "A",
          "text": "有界队列利用连续内存硬件预取特性，可把队列中已经积压的慢速 I/O 任务执行耗时自动加速十倍处理完毕"
        },
        {
          "key": "B",
          "text": "突发流量超消费能力时，无界队列会无限堆积吃光内存致 OOM；有界队列可通过阻塞/丢弃/降级实现背压保护"
        },
        {
          "key": "C",
          "text": "无界链表队列在每次头部出队时都必须从头到尾遍历整条链表耗时 `O(n)`，只有有界队列才支持 `O(1)` 出队"
        },
        {
          "key": "D",
          "text": "因为 C 语言标准库无法用动态链表实现长度自动增长的无界队列，工程上只能退而求其次采用定长数组队列"
        }
      ],
      "answer": "B",
      "explanation": "这就是把你 STM32 FreeRTOS 里“有限深度队列（深度 8）”的工程意识原封不动搬到 Linux 服务端！上游来得太快、下游处理不过来（比如网络断了或硬盘卡顿）时，无界队列看似“不丢任务”，实际上是在掩盖问题直到把整机内存吃爆触发 OOM 全盘雪崩！有界队列配上清晰的满队策略（阻塞生产者限流 / 丢弃最旧过时采样 / 直接返回忙碌错误），才能在极端压力下保住系统不死！"
    },
    {
      "id": "v2-os-lib-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "静态库",
        "动态库",
        "链接",
        "共享内存"
      ],
      "question": "对比 Linux 下的 **静态库（`.a`）** 与 **动态库（`.so`）** 的链接时机、镜像体积、升级维护及多进程内存占用特点，完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "静态库函数调用的运行速度必然慢于动态库，因为每次调用静态库接口都必须额外经过 PLT/GOT 间接跳转表"
        },
        {
          "key": "B",
          "text": "动态库为了保证多进程隔离安全，每个进程启动时都必须把 `.so` 代码段在物理内存中单独拷贝一份私有副本"
        },
        {
          "key": "C",
          "text": "静态库链接期打包进可执行文件（无运行依赖、升级须重编）；动态库运行期加载，多进程共享物理只读代码页省内存"
        },
        {
          "key": "D",
          "text": "静态库仅在程序启动运行后才按需动态搜索加载，因此采用静态库链接生成的可执行文件体积比动态库小得多"
        }
      ],
      "answer": "C",
      "explanation": "记住静态库和动态库的四大维度对比（200 页 PDF 第 30 题重点）：\n- **链接时机**：静态库 `.a` 在构建链接期直接拷进 ELF，运行零外部依赖（嵌入式根文件系统做极致精简或交叉编译单文件发布时很有用），但改库里一行代码所有依赖它的程序全得重编；\n- **动态库 `.so`**：编译动态库要加 **`-fPIC`（位置无关代码）** + `-shared`；运行时由动态链接器 `ld-linux.so` 装载，通过 **PLT/GOT 表** 实现延迟绑定（仅略慢于静态直调，故 A 错），最大杀招是全系统 50 个进程用同一个 `libc.so` 时物理内存只放**唯一一份代码页**（靠虚拟内存映射共享，极大省嵌入式 Linux RAM！）。"
    },
    {
      "id": "v2-os-lib-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "动态库",
        "fPIC",
        "LD_LIBRARY_PATH",
        "ldd"
      ],
      "question": "在嵌入式 Linux 开发板上运行刚交叉编译好的程序，终端报错 `error while loading shared libraries: libsensor.so: cannot open shared object file`。以下排查与解决步骤最准确的是？",
      "options": [
        {
          "key": "A",
          "text": "只要把 `libsensor.so` 复制到与可执行文件完全相同的当前工作目录下，Linux 动态链接器默认必然优先搜索当前目录"
        },
        {
          "key": "B",
          "text": "用 `ldd` 查依赖，将库放 `/usr/lib` 并跑 `ldconfig`，或配 `LD_LIBRARY_PATH` / `-Wl,-rpath`"
        },
        {
          "key": "C",
          "text": "该报错说明开发板 DDR 物理内存条存在坏块导致共享库映射失败，只能通过更换硬件内存芯片后重新烧录镜像解决"
        },
        {
          "key": "D",
          "text": "把 `libsensor.so` 直接重命名为头文件 `libsensor.h` 并复制到 `/tmp` 临时目录中，重新启动可执行程序即可自动识别"
        }
      ],
      "answer": "B",
      "explanation": "注意 **A 选项是从 Windows 切到 Linux 的高频翻车坑**：Windows 会默认在 `.exe` 同级目录找 `.dll`，但 **Linux 动态链接器默认绝不搜当前目录 `.`**（防恶意同名 `.so` 劫持）！Linux 搜 `.so` 的经典顺序是：`DT_RPATH` → `LD_LIBRARY_PATH` → `DT_RUNPATH` → `/etc/ld.so.cache`（由 `ldconfig` 刷新）→ `/lib` & `/usr/lib`。所以自己编译的 `.so` 就算就躺在可执行文件旁边，不配路径照样报 `cannot open shared object file`！"
    },
    {
      "id": "v2-os-lnk-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "硬链接",
        "软链接",
        "inode",
        "文件系统"
      ],
      "question": "在 Linux 文件系统中，对比 **硬链接（`ln src dst`）** 与 **软链接/符号链接（`ln -s src dst`）** 的底层机制，下列说法完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "硬链接共享同 inode（删原仍可读、禁跨分区/目录）；软链接为新 inode 存路径（可跨分区/目录、删原断链）"
        },
        {
          "key": "B",
          "text": "软链接与原文件共享同一个底层 inode 编号并递增引用计数，即使原文件已被删除，通过软链接仍可读出全部数据"
        },
        {
          "key": "C",
          "text": "硬链接会把原文件占用的全部磁盘数据块完整拷贝一份独立副本，因此删除原文件后原路径与新路径占用总空间不变"
        },
        {
          "key": "D",
          "text": "硬链接可以自由跨越不同磁盘文件系统分区甚至指向远端 NFS 目录，而软链接则受内核限制只能在同一分区内创建"
        }
      ],
      "answer": "A",
      "explanation": "抓住 **inode** 两个字，软硬链接一切区别全部秒推：\n- Linux 文件数据真正绑在 **inode** 上，文件名只是目录项里“名字 → inode 号”的一条指针！创建**硬链接**只是多加了一条指向同一 inode 的名字（链接计数 `+1`，0 份数据拷贝，故 C 错）；只有当该 inode 的硬链接数归 `0` 且**没有进程仍打开着它的文件描述符**时，内核才真正回收磁盘块！（这也是为什么有时候删掉了一个 10GB 大日志文件，用 `df -h` 一看磁盘空间居然没释放——因为日志进程还握着它的 `fd` 没关！）；\n- **软链接**有自己独立的 inode，内容就是一串路径文本（如 `/lib/libc.so.6`），灵活能跨分区能指目录，但原文件一删它就指空了。"
    },
    {
      "id": "v2-os-lnk-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "unlink",
        "磁盘空间未释放",
        "inode",
        "Linux排错"
      ],
      "question": "在一台嵌入式 Linux 设备上，一个 500MB 的传感器日志文件撑爆了存储空间。运维人员直接执行 `rm /var/log/sensor.log` 删除了文件，`ls` 确实看不见了，但用 `df -h` 一看磁盘使用率依然是 `100%`！最常见的原因与解决办法是？",
      "options": [
        {
          "key": "A",
          "text": "因为 `sensor.log` 体积超过 100MB 触发了文件系统保护阈值，普通 `rm` 命令无法彻底回收，必须重新格式化分区"
        },
        {
          "key": "B",
          "text": "Linux 的 `df -h` 命令为了减少磁盘 I/O 默认每 24 小时才刷新一次元数据缓存，实际上磁盘可用空间早已被释放"
        },
        {
          "key": "C",
          "text": "采集进程仍持有已打开的 `fd`（引用未归零）致磁盘块未释放；用 `lsof | grep deleted` 定位重启或截断清空"
        },
        {
          "key": "D",
          "text": "嵌入式 Linux 的 `rm` 命令默认只是把文件移入隐藏回收站 `/root/.trash`，必须再执行 `rm -rf /root/.trash` 才释放"
        }
      ],
      "answer": "C",
      "explanation": "生产环境经典运维神题！文件删除（`unlink`）只是把目录项名字拆掉让硬链接数减 1，只要还有活进程打开着它的文件描述符 `fd`，内核依然死守着那些磁盘数据块不敢回收！所以正确清正在写的超大日志文件姿势，要么先重启对应服务让它关掉旧 `fd`（配合 `logrotate` 轮转），要么直接清空内容而不删文件：`truncate -s 0 /var/log/sensor.log`（或 `: > /var/log/sensor.log`）！"
    },
    {
      "id": "v2-os-aio-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "同步异步",
        "阻塞非阻塞",
        "IO模型",
        "epoll"
      ],
      "question": "在 Unix/Linux 五大 I/O 模型中，必须分清 **“阻塞 vs 非阻塞”** 与 **“同步 vs 异步”** 两个正交维度。关于 `epoll`（I/O 多路复用）属于哪一类，最准确的定性是？",
      "options": [
        {
          "key": "A",
          "text": "“非阻塞”与“异步”在内核 I/O 语义上完全等价，只要给 socket 加上 `O_NONBLOCK` 标志即升级为异步 I/O"
        },
        {
          "key": "B",
          "text": "`epoll` 属于完全异步 I/O（AIO）：数据就绪后内核会自动将数据直接拷贝进用户缓冲区，再通过异步回调通知应用"
        },
        {
          "key": "C",
          "text": "阻塞 I/O 在等待网卡数据到达期间不会让出处理器，而是以 100% CPU 占用率在内核死循环轮询网卡状态寄存器"
        },
        {
          "key": "D",
          "text": "`epoll` 属同步 I/O：虽可高效监听海量连接，但就绪后仍须用户线程主动调用 `read()` 将数据从内核拷入用户态"
        }
      ],
      "answer": "D",
      "explanation": "按《Unix 网络编程》权威定义把 I/O 拆成两阶段：① **等数据就绪（内核缓冲有数据）**；② **搬运数据（内核态 → 用户态）**。\n- **阻塞 vs 非阻塞**：看第 ① 阶段没数据时调用会不会立刻返回（阻塞就睡觉等，不占 CPU，C 错；非阻塞立刻返回 `EAGAIN`）；\n- **同步 vs 异步**：看第 ② 阶段**谁来执行数据拷贝**！阻塞 I/O、非阻塞轮询、信号驱动 I/O 和 `select/poll/epoll` 都要用户线程自己调用 `read()` 同步卡着完成内核→用户拷贝，全属于**同步 I/O**！只有像 Linux **`io_uring`** / POSIX AIO 这样，用户提交请求立刻返回，由内核连等带拷贝全包圆、彻底拷进用户缓冲区后再发完成通知，才叫真正的**异步 I/O**！"
    },
    {
      "id": "v2-os-aio-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "非阻塞IO",
        "EAGAIN",
        "EWOULDBLOCK",
        "Socket"
      ],
      "question": "将 Linux 串口或 TCP Socket 设为非阻塞模式（`O_NONBLOCK`）后调用 `read(fd, buf, len)`，如果此时内核接收缓冲区恰好暂时为空，函数会如何返回？",
      "options": [
        {
          "key": "A",
          "text": "立即返回 `-1` 且说明对端已异常断开或底层串口硬件故障，应用层必须立刻调用 `close(fd)` 释放并销毁连接"
        },
        {
          "key": "B",
          "text": "返回 `-1` 且置 `errno` 为 `EAGAIN`/`EWOULDBLOCK`，表示暂时无数据可读，不可关闭连接"
        },
        {
          "key": "C",
          "text": "依然会将当前线程挂入内核阻塞队列休眠等待，直到串口或对端至少发来 1 个有效字节后才会唤醒返回"
        },
        {
          "key": "D",
          "text": "立即返回 `0`，表示内核接收缓冲区当前暂时没有新字节到达，应用层稍后再循环调用 `read()` 重试即可"
        }
      ],
      "answer": "B",
      "explanation": "写 `epoll` + 非阻塞读写循环 100% 必考的返回值区分！记住这三个返回值的铁打含义：\n- **`ret > 0`**：真实读到了 `ret` 字节；\n- **`ret == 0`**：**对端正常关闭了连接（EOF）**（绝不是“暂时没数据”，D 错！）；\n- **`ret == -1`**：赶紧查 `errno`！若是 **`EAGAIN` / `EWOULDBLOCK`**（非阻塞下数据已经读干净，等下次事件再读）或 **`EINTR`**（被信号打断重试即可），都**不是真出错**，绝不能误杀连接；只有其他错误码才是真异常！"
    },
    {
      "id": "v2-os-csw-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "上下文切换",
        "自愿切换",
        "非自愿切换",
        "性能分析"
      ],
      "question": "使用 Linux 性能工具 `pidstat -w` 排查服务延迟抖动时，会看到两个指标：`cswch/s`（自愿上下文切换）和 `nvcswch/s`（非自愿上下文切换）。如果某服务 `nvcswch/s`（非自愿切换）异常飙高，通常说明系统面临什么瓶颈？",
      "options": [
        {
          "key": "A",
          "text": "CPU 竞争激烈（可运行线程远超核数），线程频繁因时间片耗尽或被高优先级抢占而被迫让出 CPU"
        },
        {
          "key": "B",
          "text": "业务线程大多处于 `sleep()` 休眠或阻塞等待磁盘与网络 I/O 返回的状态，整机 CPU 算力极度空闲"
        },
        {
          "key": "C",
          "text": "程序完全采用无锁设计且没有任何线程调度争抢，所有任务都严格按既定顺序在单核上依次串行完成"
        },
        {
          "key": "D",
          "text": "系统物理内存资源充裕且无任何缺页换出，磁盘顺序读写吞吐已稳定达到硬件接口的理论最高峰值"
        }
      ],
      "answer": "A",
      "explanation": "两个指标一眼看穿系统瓶颈：① **自愿切换 `cswch` 飙高**：线程主动让出 CPU（等锁、等 I/O、等信号量/网络），排查锁竞争过烈或磁盘/网络慢；② **非自愿切换 `nvcswch` 飙高**：线程手里明明有活干却被迫踢下 CPU（时间片用完或被抢占），说明 CPU 负载过重或线程池开得太多，该减线程数或优化热代码算法！"
    },
    {
      "id": "v2-os-csw-2",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "中断切换",
        "任务切换",
        "寄存器保存",
        "Cortex-M"
      ],
      "question": "把 STM32 FreeRTOS 的一次任务上下文切换（`PendSV`）和一次普通硬件外设中断对比，为什么在 Cortex-M4 上完整任务切换必须额外由软件手动压栈保存 **`R4 ~ R11`**？",
      "options": [
        {
          "key": "A",
          "text": "因为 Cortex-M4 硬件响应中断时压根不会自动保存任何通用寄存器，全部 16 个核心寄存器都须靠软件手写压栈"
        },
        {
          "key": "B",
          "text": "因为 `R4-R11` 寄存器在 Cortex-M4 架构里物理映射在片外 Flash 中，硬件异常入口逻辑无法直接自动压栈"
        },
        {
          "key": "C",
          "text": "因为标准 C 语言函数编译后永远不会使用 `R4-R11`，只有 `PendSV` 调度器借用这 8 个寄存器存放全局任务链表"
        },
        {
          "key": "D",
          "text": "进中断硬件仅自动保存 `R0-R3/R12/LR/PC/xPSR`，`R4-R11` 须由 `PendSV` 手动压栈恢复"
        }
      ],
      "answer": "D",
      "explanation": "又一次把 C 的 AAPCS 调用约定、Cortex-M 异常压栈和 RTOS 调度严丝合缝焊在一起！普通 ISR 就是一个符合 AAPCS 的 C 函数——硬件自动保好 `R0-R3, R12, LR, PC, xPSR`，编译器在 ISR 用到 `R4~R11` 时会自动生成 `PUSH/POP` 还原，所以退出 ISR 回到**同一个任务**时 `R4~R11` 毫发无损！但 `PendSV` 要切去跑**另一个完全不同的任务 B**，任务 A 的 `R4~R11` 必须由 `PendSV_Handler` 手动压进任务 A 的 PSP 栈（若开启了 FPU 还得保存 `S16~S31`），再从任务 B 的 PSP 栈把任务 B 的 `R4~R11` 弹出来，完美切换！"
    },
    {
      "id": "v2-os-dmn-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "守护进程",
        "Daemon",
        "setsid",
        "Linux后台"
      ],
      "question": "在嵌入式 Linux 里写一个脱离 SSH 终端、开机后一直在后台默默采集上报数据的 **守护进程（Daemon）**，经典创建步骤中 `fork()` 后父进程退出、子进程调用 **`setsid()`** 的核心目的是？",
      "options": [
        {
          "key": "A",
          "text": "把进程的标准输入、输出与错误流永久绑定到当前 SSH 串口终端，方便运维人员随时实时查看调试日志"
        },
        {
          "key": "B",
          "text": "创建新会话（Session）并脱离原控制终端，防止关闭 SSH 窗口发出的 `SIGHUP` 信号连带杀死后台服务"
        },
        {
          "key": "C",
          "text": "把当前用户态守护进程直接提权为 Linux 内核态驱动程序，使其绕过权限校验直接操作硬件外设寄存器"
        },
        {
          "key": "D",
          "text": "向内核申请无限大的物理内存常驻豁免权，彻底阻止 Linux OOM Killer 在整机内存耗尽时终止该进程"
        }
      ],
      "answer": "B",
      "explanation": "标准守护进程创建五步曲记一遍就能写出来：① `fork()` 后父进程退出（确保子进程不是原进程组组长，才能成功 `setsid`）；② **`setsid()`** 开新会话彻底摆脱控制终端（防关掉终端发 `SIGHUP` 干掉服务）；③ `chdir(\"/\")` 切根目录（防止占用某个 U 盘挂载点导致 U 盘卸载不了！）；④ `umask(0)` 重设权限掩码；⑤ 关闭并把 `stdin/stdout/stderr` 重定向到 `/dev/null`（现代 Linux 也可直接交给 `systemd` 托管简化）。"
    },
    {
      "id": "v2-os-kth-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "内核线程",
        "用户线程",
        "1:1模型",
        "Linux线程"
      ],
      "question": "关于 Linux 的 POSIX 线程（NPTL 实现）与内核线程（`kthread`）的底层实现关系，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "1:1 模型，`pthread` 经 `clone()` 对应 `task_struct`；纯内核线程 `kworker` 无用户空间（`mm==NULL`）"
        },
        {
          "key": "B",
          "text": "在 Linux 中调用 `pthread_create()` 创建线程时，底层走的是与进程替换完全相同的 `execve()` 系统调用而非 `clone()`"
        },
        {
          "key": "C",
          "text": "Linux 内核完全感知不到用户态 `pthread` 的存在，所有 POSIX 线程都是在单核用户态通过软件时间片模拟的 N:1 协程"
        },
        {
          "key": "D",
          "text": "纯内核线程 `kworker` 拥有独立的用户态虚拟地址空间与 8MB 用户栈，可直接调用 `execve()` 执行 `/bin/ls` 等程序"
        }
      ],
      "answer": "A",
      "explanation": "Linux 内核的统一哲学极其简洁：**内核里压根不区分进程和线程，全都是 `task_struct`！** 区别只在调用 `clone()` 时传的共享标志：`fork()` 不传 `CLONE_VM`（独立地址空间）；`pthread_create()` 传入 `CLONE_VM | CLONE_FILES | CLONE_SIGHAND | CLONE_THREAD`（共享地址空间和文件表），所以每个 `pthread` 都能被内核调度到多核上真正并行！而驱动里用 `kthread_run()` 创建的纯内核线程（`ps aux` 里带方括号如 `[kworker/0:1]`）永远只在内核态干活，`mm` 指针直接为 `NULL`（借用上一个进程的内核页表映射，连切页表都省了！）。"
    },
    {
      "id": "v2-os-hnc-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "堆空间",
        "虚拟连续",
        "物理不连续",
        "页表"
      ],
      "question": "200 页 PDF《操作系统篇》第 42 题：“在带 MMU 的 Linux 系统中，为什么说进程用 `malloc` 申请的一大块堆内存，在虚拟地址上是连续的，但在物理 DDR 内存上通常并不连续？”",
      "options": [
        {
          "key": "A",
          "text": "因为物理 DDR 内存颗粒内部寻址空间天生不连续，每相邻 4 字节存储单元之间都固定间隔着硬件保留空隙"
        },
        {
          "key": "B",
          "text": "只有内核 `kmalloc()` 分配的内存才允许物理不连续，用户态 `malloc()` 申请的 100MB 堆内存则强制物理连续"
        },
        {
          "key": "C",
          "text": "因为用户态 `malloc` 返回的数组在虚拟地址空间中同样是不连续的，不能通过 `p++` 指针自增顺序遍历元素"
        },
        {
          "key": "D",
          "text": "MMU 页表按 4KB 独立映射，可将连续虚拟页映射到物理分散的任意空闲页框，兼顾连续语义与消碎片"
        }
      ],
      "answer": "D",
      "explanation": "一句话同时串联起虚拟内存、页表和 Linux 驱动的 `kmalloc` vs `vmalloc`！用户态眼里 `p[0] ~ p[100000]` 是一整条平坦顺滑的虚拟大马路，底层物理 DDR 里却可以东拼西凑分散在十几个空闲 4KB 页框中，由 MMU 页表无缝拼接起来——这也是为什么在 Linux 驱动里做普通大缓冲可以用物理不连续的 `vmalloc`，而**给不支持 Scatter-Gather 的老式 DMA 控制器分配缓冲区就必须用物理连续的 `kmalloc` / `dma_alloc_coherent`**（因为 DMA 直接走物理地址不认 CPU 页表）！"
    },
    {
      "id": "v2-os-fd-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "文件描述符",
        "fork",
        "文件偏移量",
        "打开文件表"
      ],
      "question": "父进程先 `open(\"data.txt\", O_RDONLY)` 打开文件得到 `fd = 3`，随后调用 `fork()` 创建子进程。如果子进程先通过 `fd = 3` 读取了前 10 个字节，接着父进程再通过 `fd = 3` 读取 10 个字节，父进程读到的是文件的哪一段？",
      "options": [
        {
          "key": "A",
          "text": "第 1~10 字节：`fork()` 会为子进程单独深拷贝一份独立的内核 `struct file` 与读写偏移量，父子读取互不干扰"
        },
        {
          "key": "B",
          "text": "父进程调用 `read()` 直接返回 `-1` 并置 `errno=EBADF`，因 `fork()` 已将原 `fd=3` 所有权强制移交给子进程"
        },
        {
          "key": "C",
          "text": "文件末尾最后 10 字节：子进程读完后内核会自动将父进程的读写偏移量重置到 `SEEK_END` 并切换为倒序读取"
        },
        {
          "key": "D",
          "text": "第 11~20 字节：`fork()` 后父子 fd 表虽各自复制，但指向同一内核 `struct file`，因此共享读写偏移量"
        }
      ],
      "answer": "D",
      "explanation": "搞懂 Linux 内核文件管理的三层表结构，这道高难度题迎刃而解：\n`进程私有 fd 表 ──▶ 系统打开文件表（struct file，存读写偏移量 f_pos 和读写标志！） ──▶ 文件 inode 表`\n- **先 `open` 再 `fork`**：父子两张 fd 表的第 3 项指向**同一个 `struct file`**，所以**共享同一个 `f_pos` 偏移量**（子进程往前推 10 字节，父进程接着从第 11 字节往下读！）；\n- **各自独立 `open` 同一个文件**：内核创建两个独立的 `struct file`，指向同一个 `inode`，此时两个进程各自维护**独立**的偏移量（A 写了可能会覆盖 B，除非加 `O_APPEND` 原子追加标志！）。"
    },
    {
      "id": "v2-os-ext-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "exit",
        "_exit",
        "缓冲刷新",
        "进程终止"
      ],
      "question": "对比 C 标准库函数 **`exit(0)`** 与 Linux 系统调用 **`_exit(0)`** 在终止进程时的核心差异，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`fork()` 后的子进程若继承了父进程未刷新的 `stdout` 缓冲区，调用标准库 `exit()` 退出绝不会引发缓冲内容重复打印"
        },
        {
          "key": "B",
          "text": "`exit()` 会执行 `atexit` 清理并刷新关闭标准 I/O 缓冲后再进内核；`_exit()` 直接陷入内核终止，不刷用户态缓冲"
        },
        {
          "key": "C",
          "text": "调用 `_exit(0)` 结束进程后，操作系统内核不会自动回收该进程占用的底层文件描述符 `fd` 和动态申请的堆内存"
        },
        {
          "key": "D",
          "text": "`_exit()` 会先刷新全部用户态标准 I/O 缓冲并调用 `atexit` 回调，而 `exit()` 则直接陷入内核强杀进程不刷新缓冲"
        }
      ],
      "answer": "B",
      "explanation": "直接回扣前面 C 语言和 `fork()` 联动题！如果你在 `fork()` 后子进程里执行 `exec()` 失败准备直接退出，标准最佳实践是调 **`_exit(1)`** 而不是 `exit(1)`——正是为了避免子进程把从父进程那里继承来的用户态 `stdout` 缓冲区再重复刷一遍！另外注意 **C 选项的边界辨析**：无论 `exit` 还是 `_exit`，只要进程一终止，**内核都会自动回收该进程的虚拟内存、堆和所有底层文件描述符**，`_exit` 跳过的仅仅是**用户态**的 C 库清理和缓冲刷盘！"
    },
    {
      "id": "v2-os-cmd-1",
      "category": "操作系统与并发",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "Linux命令",
        "ulimit",
        "chmod",
        "ps",
        "free"
      ],
      "question": "在 WSL2 或嵌入式 Linux 开发板上进行日常运维调试时，下列常用命令与功能的对应关系，**全部正确**的一组是？",
      "options": [
        {
          "key": "A",
          "text": "`tar -czf` 解压 `.zip` 压缩包 · `uname -r` 强制重启内核 · `chmod 755` 动态扩充默认栈 · `ulimit -s` 强制卸载挂载磁盘"
        },
        {
          "key": "B",
          "text": "`top` 查磁盘分区挂载表 · `df -h` 查实时 CPU 占用率 · `ps aux` 改文件所有者与权限 · `free -h` 强行清理僵尸进程"
        },
        {
          "key": "C",
          "text": "`free -h` 释放已占磁盘空间 · `ulimit -s` 查物理 CPU 核数 · `chmod 755` 赋所有用户可写 · `uname -r` 查当前用户名"
        },
        {
          "key": "D",
          "text": "`free -h` 查内存 · `ps aux` 查进程 · `ulimit -s` 查栈 · `chmod 755` 赋 `rwxr-xr-x` · `uname -r` 查内核"
        }
      ],
      "answer": "D",
      "explanation": "把 200 页 PDF《操作系统篇》第 46 题的高频 Linux 命令一次打包记稳：`chmod 755` 拆二进制是 `111(rwx) 101(r-x) 101(r-x)`（所有者读写执行，同组和其他人读执行）；查栈大小 `ulimit -s`（Linux 默认线程栈常为 8192 KB = 8MB，远大于 FreeRTOS 的几 KB）；查内存看 `free -h` 的 `available` 列（不要被 Linux 拿空闲 RAM 做 `buff/cache` 文件缓存吓到以为内存没了！）；查磁盘看 `df -h` / `du -sh`；查实时 CPU 和进程看 `top` / `htop` / `ps aux`；压缩解压 `.tar.gz` 用 `tar -czf` / `tar -xzf`。"
    },
    {
      "id": "v2-lnx-boot-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "Linux启动流程",
        "U-Boot",
        "设备树",
        "根文件系统"
      ],
      "question": "一块嵌入式 Linux 开发板（如 i.MX6ULL / RK3568）从通电到进入终端 Shell，完整的标准启动链路顺序是？",
      "options": [
        {
          "key": "A",
          "text": "BootROM → U-Boot（初始化时钟/DDR 并加载镜像）→ Linux Kernel（解析 DTB 与驱动）→ 挂载 RootFS → 启动 `/sbin/init`"
        },
        {
          "key": "B",
          "text": "BootROM → U-Boot 直接初始化 MMU 并挂载 ext4 根文件系统 → 启动 `/sbin/init` 守护进程 → 最后按需将 Linux Kernel 加载进 DDR"
        },
        {
          "key": "C",
          "text": "BootROM → 先挂载 RootFS 启动 `/bin/sh` 终端 → 由 Shell 脚本按需加载 Linux Kernel 与设备树 → 最后运行 U-Boot 完成外设初始化"
        },
        {
          "key": "D",
          "text": "BootROM → Linux Kernel 直接从外部 NAND Flash 原地执行（XIP）→ 挂载 RootFS 并启动应用 → 再由内核回调 U-Boot 初始化外部 DDR"
        }
      ],
      "answer": "A",
      "explanation": "对照你已经亲手写过的 STM32F407 Bootloader，嵌入式 Linux 启动链路瞬间秒懂！\n1. **BootROM**：芯片厂固化在硅片里的极小引导代码（好比 STM32 的 System Memory），根据拨码从 SD/eMMC/NAND 把 U-Boot 搬进片内 SRAM 跑；\n2. **U-Boot**：好比你写的 64KB Bootloader 的超级进化版——它把外部大容量 **DDR 内存**初始化好、把外存里的内核镜像（`zImage`/`Image`）和**设备树 `.dtb`** 搬进 DDR，并把启动参数 `bootargs` 和 DTB 地址交给内核；\n3. **Linux Kernel**：开启 MMU、解析 DTB、拉起所有子系统和驱动、按 `root=/dev/mmcblk0p2` 挂载**根文件系统（RootFS）**；\n4. **`init`（PID 1）**：运行第一个用户态进程（BusyBox `init` 或 `systemd`），拉起你的采集/界面应用！"
    },
    {
      "id": "v2-lnx-boot-2",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "U-Boot",
        "DDR初始化",
        "SPL",
        "启动流程"
      ],
      "question": "在嵌入式 Linux 启动过程中，为什么必须先由 U-Boot（或前级 SPL）在片内几十 KB 的小 SRAM 里跑一小段代码初始化外部 **DDR 控制器**，而不能直接把几 MB 的 Linux 内核加载到 DDR 里运行？",
      "options": [
        {
          "key": "A",
          "text": "上电瞬间外部 DDR 时序、刷新频率与控制器寄存器均未配置，完全不可读写；须先在免初始化的片内 SRAM 跑 SPL/U-Boot 配通 DDR 后再搬入内核"
        },
        {
          "key": "B",
          "text": "这是早期 ARM9 平台的兼容遗留流程；现代 Cortex-A 芯片上电后硬件会自动完成 DDR 时序校准，SPL 仅负责校验内核镜像的 CRC 签名完整性"
        },
        {
          "key": "C",
          "text": "上电瞬间外部 DDR 控制器默认处于只读保护态，必须先在片内 SRAM 里运行 SPL 解锁写权限并把内核镜像重定位为可写段后，才能写入 DDR 执行"
        },
        {
          "key": "D",
          "text": "片内 SRAM 容量与外部 DDR 相当，之所以分两级加载是为了先在片内 SRAM 启动内核 MMU 建立页表，随后再把外部 DDR 映射为内核的高速缓存区"
        }
      ],
      "answer": "A",
      "explanation": "直接回扣模块 4 的 SRAM vs DRAM 物理特性！片内 SRAM 靠 6 管触发器上电就能直接用，但面积金贵通常只有几十到几百 KB，装不下几 MB 的完整 U-Boot 和十几 MB 的 Linux 内核；外部 DDR 便宜大容量（512MB~4GB），但上电时是一片哑巴内存，必须先配好 PLL 时钟、引脚驱动强度、刷新周期和读写校准（Training）才能读写！于是分成优雅的接力赛：BootROM 把几十 KB 的 **SPL（Secondary Program Loader）** 搬进片内 SRAM → SPL 配通外部 DDR → 把完整 U-Boot 和 Linux 内核搬进 DDR 撒欢跑！"
    },
    {
      "id": "v2-lnx-boot-3",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "根文件系统",
        "Kernel Panic",
        "bootargs",
        "排错"
      ],
      "question": "嵌入式 Linux 板子通电后，串口正常打印出 U-Boot 菜单和一大段 Linux 内核启动日志，但在最后突然卡死报错：`Kernel panic - not syncing: VFS: Unable to mount root fs on unknown-block(0,0)`。最应该优先排查哪一项？",
      "options": [
        {
          "key": "A",
          "text": "优先检查 PC 端串口调试助手的波特率与流控配置是否与 `console=` 一致，将波特率改为 9600bps 并重连串口即可恢复根文件系统挂载"
        },
        {
          "key": "B",
          "text": "核对 U-Boot 传入内核的 `bootargs` 中 `root=` 分区名是否写错、对应存储与文件系统驱动是否编进内核，以及根文件系统镜像是否损坏"
        },
        {
          "key": "C",
          "text": "优先排查板载外部 DDR 颗粒虚焊或时序参数不稳定，此类硬件故障通常会导致 U-Boot 与内核镜像读写出错并在挂载阶段直接触发 VFS 异常"
        },
        {
          "key": "D",
          "text": "说明目标板镜像缺少用户态 `gcc` 工具链与 `/etc/fstab` 脚本，内核在 VFS 阶段无法动态编译挂载脚本，须先在内核配置中开启工具链支持"
        }
      ],
      "answer": "B",
      "explanation": "这是嵌入式 Linux 移植第一天必遇的经典报错，看懂一句日志就能秒修！既然 U-Boot 和内核都打出一大屏清晰日志，说明电源、时钟、DDR、串口波特率、内核加载全部 100% 正常（C、A 排除）。报错明确写着 **`VFS: Unable to mount root fs`**：内核准备交棒给根文件系统时找不到 `root=` 指定的块设备或识别不了它的文件系统格式（比如 `bootargs` 里 `root=/dev/mmcblk1p2` 写错成 `0p2`，或者把 ext4/eMMC 驱动错编译成 `.ko` 模块而不是 `y` 编进内核——根文件系统还没挂上，内核根本没地方读 `.ko`！）。"
    },
    {
      "id": "v2-lnx-dts-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "设备树",
        "DTS",
        "DTB",
        "驱动解耦"
      ],
      "question": "ARM Linux 从 3.x 内核起全面推行 **设备树（Device Tree：源码 `.dts/.dtsi`，由 `dtc` 编译为二进制 `.dtb`）** 来取代过去把板级硬件信息写死在 `board-xxx.c` 代码里的做法。设备树解决的最核心痛点是？",
      "options": [
        {
          "key": "A",
          "text": "用声明式 `.dts` 节点直接替代内核里的 C 语言驱动代码，内核解析 `.dtb` 后会自动生成外设的字符设备与寄存器读写逻辑，无需维护 `.c` 驱动"
        },
        {
          "key": "B",
          "text": "专门用于替代 U-Boot SPL 完成芯片上电阶段的外部 DDR 时序训练与时钟树配置，将引导代码与 SoC 寄存器初始化从 Bootloader 中完全剥离"
        },
        {
          "key": "C",
          "text": "把板级硬件描述改为保存在根文件系统的文本配置文件，驱动在运行态通过 VFS 接口按需读取解析，从而省去内核启动阶段对硬件资源的静态探测流程"
        },
        {
          "key": "D",
          "text": "将具体板卡的硬件拓扑（寄存器基址、中断号、I2C 地址、引脚复用）与通用驱动源码解耦；换板只需改 `.dts` 重编 `.dtb`，无需重编整个内核"
        }
      ],
      "answer": "D",
      "explanation": "把设备树类比成你用 STM32CubeMX 换引脚时改的硬件配置清单：早期 ARM 生态碎片化严重，同一颗 SoC 衍生出几千块不同的板子（这块板 AHT20 接 I2C1、那块板接 I2C2、LED 接 PA5 还是 PB3），如果全写死在内核 `.c` 文件里，内核源码树瞬间爆炸（当年 Linus 气得大骂“This whole ARM thing is a f*cking pain in the ass”！）。引入**设备树**后，同一份编译好的通用内核镜像 + 通用 `aht20.c` 驱动，只需换一个几十 KB 的 `.dtb` 硬件清单文件就能通吃几十款不同板卡！"
    },
    {
      "id": "v2-lnx-dts-2",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "设备树",
        "compatible",
        "reg",
        "驱动匹配"
      ],
      "question": "在设备树中为板载 I2C 温湿度传感器 AHT20 添加了一个子节点：\n```dts\n&i2c1 {\n    aht20@38 {\n        compatible = \"aosong,aht20\";\n        reg = <0x38>;\n        status = \"okay\";\n    };\n};\n```\n关于其中三个关键属性的作用，下列说法完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "`status = \"okay\"` 用于标记该外设已通过自检且默认禁用，`status = \"disabled\"` 才表示允许内核加载驱动并延迟到用户态按需开启传感器的总线供电"
        },
        {
          "key": "B",
          "text": "`compatible` 仅用于 `/sys` 目录展示厂商备注信息，Linux I2C 总线实际依据节点名称 `aht20@38` 中的前缀字符串去查找并绑定对应驱动程序"
        },
        {
          "key": "C",
          "text": "`compatible` 匹配驱动 `of_match_table`；`reg = <0x38>` 填未左移的 7 位 I2C 地址；`status = \"okay\"` 启用该节点"
        },
        {
          "key": "D",
          "text": "`reg = <0x38>` 必须改为左移 1 位后的 8 位写地址 `0x70`，否则 Linux I2C 核心层发出首字节寻址帧时会因最低位读写标志错位而收不到 ACK"
        }
      ],
      "answer": "C",
      "explanation": "看懂这 6 行 DTS，你就已经跨进 Linux 传感器驱动的大门了！特别记牢两个高频考点：\n1. **`compatible = \"厂商,型号\"`** 是设备树里最核心的匹配字段——内核遍历设备树节点时，拿着这个字符串去跟驱动代码里的 `struct of_device_id` 匹配表比对，对上了就自动调用驱动的 **`probe()`** 函数！\n2. **`reg = <0x38>`** 再次呼应模块 3 的对比坑：STM32 HAL 库要传左移后的 `0x70`，但 **Linux I2C 设备树一律填 7 位原始地址 `0x38`**（内核 I2C 核心层发帧时自己左移加 R/W 位！）。"
    },
    {
      "id": "v2-lnx-dts-3",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "设备树",
        "OF函数",
        "pinctrl",
        "驱动开发"
      ],
      "question": "在 Linux 驱动的 `probe()` 函数里，获取设备树节点中配置的寄存器地址、中断号或 GPIO 引脚时，通常使用内核提供的哪一类标准 API（如 `of_property_read_u32`、`platform_get_irq`、`devm_gpiod_get`）？如果外设引脚复用没生效（芯片引脚仍是默认模式），常需检查设备树里的哪个标准子系统属性？",
      "options": [
        {
          "key": "A",
          "text": "驱动在 `probe()` 内须直接解析 `/boot/board.dtb` 二进制镜像以提取中断号，而外设引脚复用则必须在 U-Boot 命令行中通过环境变量静态固化"
        },
        {
          "key": "B",
          "text": "驱动通过 `ioctl` 向内核查询节点属性；引脚复用配置须在根文件系统挂载后，于用户态修改 `/sys/class/gpio` 与 `/dev/gpio` 权限才生效"
        },
        {
          "key": "C",
          "text": "用 `of_*`/`platform_get_*`/`gpiod_*` 读属性；引脚复用由 `pinctrl-0` 与 `pinctrl-names` 自动配置"
        },
        {
          "key": "D",
          "text": "外设寄存器和中断号只能从全局头文件静态宏定义获取，Linux SoC 的所有 GPIO 引脚上电后默认已自动复用到对应的 I2C、SPI 和 UART 控制器"
        }
      ],
      "answer": "C",
      "explanation": "在 STM32 里配引脚复用要写 `GPIOx->AFR` 和 `GPIOx->MODER`；在嵌入式 Linux 里，这些繁琐的引脚复用、上下拉、驱动速度全统一交给 **`pinctrl` 子系统**，只需在设备树节点里写一句 `pinctrl-names = \"default\"; pinctrl-0 = <&pinctrl_i2c1>;`，内核在调用你的驱动 `probe()` 之前就自动把引脚复用全配好了，彻底解放驱动工程师！"
    },
    {
      "id": "v2-lnx-cdev-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "字符设备驱动",
        "file_operations",
        "主次设备号",
        "驱动框架"
      ],
      "question": "Linux 将设备分为**字符设备、块设备、网络设备**三大类，其中绝大多数嵌入式传感器、按键、LED、串口都属于**字符设备**。关于字符设备驱动的核心三要素（设备号、`cdev`、`file_operations`），下列说法准确的是？",
      "options": [
        {
          "key": "A",
          "text": "主设备号标识驱动类、次设备号区分实例；注册 `cdev` 并绑定 `file_operations` 回调，以响应 `open`/`read`/`write`/`ioctl`"
        },
        {
          "key": "B",
          "text": "次设备号决定由内核加载哪一份驱动程序，主设备号仅用于区分同一驱动挂载的多个同类硬件实例，且两者必须在内核编译阶段通过宏定义静态绑定"
        },
        {
          "key": "C",
          "text": "字符设备绕过 VFS 虚拟文件系统层，用户态访问此类驱动不能使用标准 `open`/`read`/`write` 系统调用，必须通过专用底层 `syscall` 接口直接通信"
        },
        {
          "key": "D",
          "text": "字符设备强制按 4KB 数据块配合内核页缓存实现随机寻道读写，而块设备（如 eMMC/硬盘）才以无缓冲的字节流顺序方式向用户态提供数据访问"
        }
      ],
      "answer": "A",
      "explanation": "“Linux 一切皆文件”的底层魔法全在 **`struct file_operations`** 里——它本质上就是你在 STM32F103 裸机监测项目里亲手写过的那个 **`i2c_ops_t` 函数指针结构体** 的内核级放大版！用户态调 `open(\"/dev/aht20\", O_RDONLY)` 和 `read(fd, buf, 8)`，VFS 虚拟文件系统顺着 `/dev/aht20` 的主设备号找到你的 `cdev`，直接回调你注册在 `file_operations` 里的 `.open` 和 `.read` 函数！D 项把字符设备（按字节流顺序访问）和块设备（按块/扇区随机访问带页缓存，如 eMMC/硬盘）刚好说反了。"
    },
    {
      "id": "v2-lnx-cdev-2",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "copy_to_user",
        "copy_from_user",
        "用户态内核态",
        "驱动安全"
      ],
      "question": "在编写字符设备驱动的 `.read(struct file *filp, char __user *buf, size_t count, loff_t *ppos)` 函数时，为什么**绝对不能**直接用 `memcpy(buf, &sensor_val, sizeof(sensor_val))` 把内核数据拷给用户态指针 `buf`，而必须使用 **`copy_to_user(buf, &sensor_val, ...)`**？",
      "options": [
        {
          "key": "A",
          "text": "`copy_to_user` 内部会优先启用 DMA 引擎异步搬运以获得比 `memcpy` 更高的吞吐量，并自动将二进制传感器数据结构序列化为用户态可直接读取的格式"
        },
        {
          "key": "B",
          "text": "Linux 内核空间为避免与 glibc 符号冲突并未提供 `memcpy` 函数实现，因此在字符设备驱动的 `.read` 回调里直接调用 `memcpy` 会在模块链接阶段报错"
        },
        {
          "key": "C",
          "text": "驱动 `.read` 中直接使用 `memcpy(buf, ...)` 在功能上与 `copy_to_user` 等价，内核规范推荐后者仅是为了消除编译器的 `__user` 地址空间类型告警"
        },
        {
          "key": "D",
          "text": "用户态 `buf` 可能是野地址、内核区地址或未映射缺页；`copy_to_user` 会校验地址合法性、安全处理缺页异常（防打崩内核）并兼容 SMAP/PAN 隔离"
        }
      ],
      "answer": "D",
      "explanation": "Linux 驱动面试必杀题！记住一条安全铁律：**内核永远不能信任用户态传进来的指针！** 假如一个写坏的用户态程序把 `NULL`、越界野地址、甚至内核自己的代码段地址当成 `buf` 传进 `read(fd, bad_ptr, 8)`：① 如果驱动傻傻直接 `memcpy`，内核自己解引用非法地址当场触发 **Kernel Oops / Panic 整机宕机**（或在 ARM 开启 PAN 硬件保护后直接报访问违例，甚至被黑客利用任意读写内核提权！）；② **`copy_to_user` / `copy_from_user`** 先用 `access_ok()` 校验地址必须落在用户空间，再利用异常修复表（fixup table）在访问缺页或坏地址时优雅返回未拷贝完的字节数（非 0 即失败，驱动返回 `-EFAULT` 给用户态而不让内核崩溃）！"
    },
    {
      "id": "v2-lnx-cdev-3",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "字符设备",
        "alloc_chrdev_region",
        "设备节点",
        "cdev"
      ],
      "question": "在现代 Linux 字符设备驱动初始化中，申请设备号时为什么推荐用 **`alloc_chrdev_region()`** 动态分配，而不再像老教程那样硬编码主设备号调用 `register_chrdev_region()`？",
      "options": [
        {
          "key": "A",
          "text": "`register_chrdev_region()` 仅支持旧版 12 位次设备号且单次读写长度受限于单页大小，而 `alloc_chrdev_region()` 解除传输长度限制并提升吞吐"
        },
        {
          "key": "B",
          "text": "调用 `alloc_chrdev_region()` 申请设备号后内核会自动完成字符设备注册，驱动无需再调用 `cdev_init()` 与 `cdev_add()` 即可响应用户态 `open()`"
        },
        {
          "key": "C",
          "text": "现代 Linux 内核已废弃主次设备号索引机制，改用设备名称字符串哈希直接匹配驱动，动态分配接口仅用于生成兼容旧版 `mknod` 工具的虚拟编号"
        },
        {
          "key": "D",
          "text": "动态分配由内核自动挑选空闲主设备号，避免与其他驱动撞号冲突，配合 `class_create` 与 `device_create` 可在 `/dev` 自动创建设备节点"
        }
      ],
      "answer": "D",
      "explanation": "硬编码 `MAJOR = 200` 看似省事，但一旦换个内核版本或加了个新外设恰好也占了 200，你的驱动 `insmod` 直接报 `-EBUSY` 加载失败！现代标准四件套：`alloc_chrdev_region()` 动态要号 → `cdev_init()` + `cdev_add()` 挂驱动 → `class_create()` + `device_create()` 通知 `udev`/`mdev` 自动创建 `/dev/xxx`（连手动敲 `mknod` 都省了！），更简单的单杂项字符设备甚至直接用 **`misc_register()`** 一行搞定（共享主设备号 `10`，自动分配次设备号并建节点）！"
    },
    {
      "id": "v2-lnx-plat-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "platform总线",
        "设备驱动模型",
        "probe",
        "总线分离"
      ],
      "question": "像 LED、按键、SoC 内部定时器这类**本身并没有物理 USB/PCI/I2C 总线**的片上外设，Linux 内核为什么要专门虚拟出一条 **`platform` 平台总线**，把它们拆成 `platform_device`（常由设备树自动生成）和 `platform_driver` 两部分？",
      "options": [
        {
          "key": "A",
          "text": "纳入统一的“总线-设备-驱动”模型，实现硬件资源（地址/中断）与驱动逻辑解耦；`device` 与 `driver` 在总线匹配成功后由内核自动回调 `probe()`"
        },
        {
          "key": "B",
          "text": "采用 `platform` 模型后内核会接管全部外设内存与中断生命周期，驱动只需实现初始化入口 `probe()`，模块卸载阶段不再需要也不允许注册 `remove()`"
        },
        {
          "key": "C",
          "text": "`platform` 总线对应 SoC 芯片内部真实的 AXI/AHB 高速并行物理总线，专门用于将片上低速外设封装为支持硬件热插拔与即插即用枚举的物理通道"
        },
        {
          "key": "D",
          "text": "只有挂载到 `platform` 虚拟总线的驱动才能申请中断号与寄存器映射；普通字符设备驱动若不实现 `platform_driver` 则无法调用 `ioremap()`"
        }
      ],
      "answer": "A",
      "explanation": "Linux 设备驱动模型的终极优雅在于 **总线-设备-驱动（Bus-Device-Driver）三角分离**：不管你是真实的 I2C、SPI、USB 总线，还是虚拟的 `platform` 总线，套路 100% 统一！**`device`**（现代由设备树 `.dtb` 启动时自动解析生成）只管申报“硬件在哪儿（寄存器基址、中断号、GPIO）”；**`driver`** 只管实现“怎么操控硬件”；**`bus`** 当红娘负责撮合（`platform_match` 优先比对设备树的 `compatible` 表！）——撮合成功就自动调用 `driver->probe(pdev)` 初始化设备，设备拔出或卸载模块就调用 `driver->remove(pdev)` 干净收尾！"
    },
    {
      "id": "v2-lnx-plat-2",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "platform总线",
        "probe匹配",
        "of_match_table",
        "排错"
      ],
      "question": "你写好了一个 `platform_driver` 驱动模块并用 `insmod my_drv.ko` 成功加载进开发板（`lsmod` 能看到它），但发现驱动里的 **`probe()` 函数压根没有被执行**！最应该优先检查的匹配链路是？",
      "options": [
        {
          "key": "A",
          "text": "因为 `insmod` 仅把模块放入内核符号表而不会触发总线重新枚举，需要再次执行 `insmod` 或先手动向 `/sys/bus/platform/drivers_probe` 写入节点名"
        },
        {
          "key": "B",
          "text": "因为 `platform_driver` 采用懒加载机制，仅执行 `insmod` 只会注册驱动结构体，必须等用户态首次调用 `open(\"/dev/xxx\")` 后内核才会触发 `probe()`"
        },
        {
          "key": "C",
          "text": "说明内核配置中漏选了 `CONFIG_PRINTK` 控制台输出选项，实际上 `probe()` 已经执行完毕，只是内部打印日志被丢弃导致误以为函数未被回调"
        },
        {
          "key": "D",
          "text": "检查设备树中该节点是否存在、`status` 是否为 `\"okay\"`，以及节点 `compatible` 字符串是否与驱动 `of_match_table` 里的项逐字完全一致"
        }
      ],
      "answer": "D",
      "explanation": "初学 Linux 驱动最常遇到的“加载成功却不进 `probe()`”排错清单：① 检查开发板实际运行的 `/proc/device-tree/` 下到底有没有你的节点（经常是改了 `.dts` 却忘了重新把新 `.dtb` 拷进开发板启动分区！）；② 检查节点 `status` 是不是还写着 `\"disabled\"`；③ 逐字核对 `compatible` 字符串有没有多空格或拼错字母；④ 检查驱动结构体里有没有把 `.driver.of_match_table = my_of_match` 挂上去！另外注意 B 错：`probe()` 在驱动与设备匹配成功瞬间就会自动执行，正是 `probe()` 里去注册 `/dev/xxx` 设备的。"
    },
    {
      "id": "v2-lnx-plat-3",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "platform总线",
        "probe失败回滚",
        "devm",
        "驱动健壮性"
      ],
      "question": "在驱动的 `probe()` 函数里，依次申请了内存、映射了寄存器、注册了中断、注册了字符设备。如果执行到最后一步“注册字符设备”失败返回 `-ENOMEM`，下面哪种处理最规范？",
      "options": [
        {
          "key": "A",
          "text": "直接 `return -ENOMEM;` 即可；只要 `probe()` 返回负错误码，内核驱动核心层会自动回收普通 `kmalloc` 与 `request_irq` 资源"
        },
        {
          "key": "B",
          "text": "先调用 `BUG_ON(1)` 或死循环将初始化线程挂起并保持现场，以便开发板保留异常时刻的寄存器映射状态供后续通过 JTAG 调试器排查原因"
        },
        {
          "key": "C",
          "text": "按申请逆序释放已获取的中断、寄存器映射与内存（或全程使用 `devm_*` 托管接口由内核自动回滚），再返回负错误码 `-ENOMEM`"
        },
        {
          "key": "D",
          "text": "记录错误日志后仍返回 `0`，把字符设备注册延迟到用户态首次 `open()` 时重试，避免返回负错误码导致整条 `platform` 总线停止枚举后续设备"
        }
      ],
      "answer": "C",
      "explanation": "注意 **A 选项是个常见误解**：普通版的 `kmalloc`、`ioremap`、`request_irq` 在 `probe()` 返回失败时内核**不会**替你自动回收，直接 `return` 会造成永久内存泄漏和悬空中断（甚至后续设备再触发中断直接干崩内核）！传统 C 驱动靠 `goto err_xxx:` 逆序清理，而现代 Linux 驱动强烈推荐全程使用 **`devm_*` 设备托管 API**（`devm_kzalloc`、`devm_ioremap_resource`、`devm_request_irq`），无论 `probe()` 中途失败还是将来 `remove()` 卸载，内核都自动按逆序精准清理，彻底消灭泄漏！"
    },
    {
      "id": "v2-lnx-kmem-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "kmalloc",
        "vmalloc",
        "物理连续",
        "DMA"
      ],
      "question": "Linux 内核驱动中对比 **`kmalloc()`** 与 **`vmalloc()`** 两种动态内存分配接口，下列说法完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "`vmalloc` 保证物理与虚拟地址均严格连续，且直接从高端内存池零拷贝划拨，分配速度远快于 `kmalloc`，是分配高速大块物理连续 DMA 缓冲区的首选接口"
        },
        {
          "key": "B",
          "text": "`vmalloc` 仅修改内核线性映射偏移而不触发页表建立与内存回收睡眠，因此在硬中断服务函数和持自旋锁的原子上下文里均可安全调用，不会引发调度异常"
        },
        {
          "key": "C",
          "text": "`kmalloc` 基于页表动态拼装机制实现，因此可以在硬中断上下文中直接使用 `GFP_KERNEL` 标志一次性申请数百 MB 至 1GB 的连续物理内存空间"
        },
        {
          "key": "D",
          "text": "`kmalloc` 保证物理与虚拟均连续（Slab/伙伴系统，适合小对象与常规 DMA）；`vmalloc` 仅虚拟连续，开销较大且不作普通 DMA"
        }
      ],
      "answer": "D",
      "explanation": "记住驱动内存分配的核心区分表：\n- **`kmalloc` / `kzalloc`**：走线性映射区，**物理连续 + 虚拟连续**，仅改 Slab 链表极快，物理地址转虚拟地址只是加减一个固定偏移！适合中小对象和常规 DMA；\n- **`vmalloc`**：需要动态拼页表，**虚拟连续但物理分散**，适合申请几 MB~几十 MB 的纯软件大缓冲区（且建页表可能睡眠，**绝不能在中断上下文调用**，故 B 错！）；\n- **专用一致性 DMA 内存**：驱动实战做 DMA 更常用 **`dma_alloc_coherent()`**（自动给你分配物理连续且**免 Cache 一致性维护**的内存，同时返回 CPU 用的虚拟地址和给 DMA 硬件填的物理/总线地址 `dma_addr_t`！）。"
    },
    {
      "id": "v2-lnx-kmem-2",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "kmalloc",
        "GFP_KERNEL",
        "GFP_ATOMIC",
        "中断上下文"
      ],
      "question": "在 Linux 驱动中调用 `kmalloc(size, flags)` 时，最常用的两个分配标志是 **`GFP_KERNEL`** 与 **`GFP_ATOMIC`**。关于两者的适用上下文及区别，完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "在硬中断 ISR 与持有 `spin_lock` 临界区内应优先传入 `GFP_KERNEL`，因其支持触发内核页面回收机制，可避免中断处理期间发生内存分配失败"
        },
        {
          "key": "B",
          "text": "`GFP_KERNEL` 内存紧张时允许睡眠等待回收（成功率高，仅用于进程上下文）；`GFP_ATOMIC` 绝不睡眠且可动用紧急预留池，用于中断上下文或持自旋锁期间"
        },
        {
          "key": "C",
          "text": "`GFP_KERNEL` 与 `GFP_ATOMIC` 在底层伙伴系统中的分配路径与睡眠行为完全一致，前者用于内核核心子系统分配，后者仅作为外部驱动模块的兼容别名保留"
        },
        {
          "key": "D",
          "text": "`GFP_ATOMIC` 申请出的内存区域由硬件总线标记为原子访问页，多线程或中断并发读写其中结构体字段时自带原子互斥保护，驱动层无需再额外加锁"
        }
      ],
      "answer": "B",
      "explanation": "极其经典的望文生义防坑题：**`GFP_ATOMIC` 里的 `ATOMIC` 指的是“分配过程是原子的、绝不会触发睡眠调度”**，绝不是“分配出来的内存自带原子锁”（D 错）！所以铁律两条：① 在 `probe()`、工作队列、`open/read/write` 等普通进程上下文且未持自旋锁时，一律用 **`GFP_KERNEL`**（内存紧时能睡一下等回收，不易失败）；② 在硬中断、Tasklet、定时器回调或已经拿了 **`spin_lock`** 的临界区里（此时严禁睡眠！），必须传 **`GFP_ATOMIC`**，并务必检查返回值是否为 `NULL`！"
    },
    {
      "id": "v2-lnx-kmem-3",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "DMA",
        "dma_alloc_coherent",
        "Cache一致性",
        "流式DMA"
      ],
      "question": "在嵌入式 Linux 驱动中为高速外设（如摄像头、网卡或高速 SPI/ADC）配置 DMA 时，内核提供了 **一致性 DMA 映射（`dma_alloc_coherent`）** 和 **流式 DMA 映射（`dma_map_single`）** 两种方式。两者的核心差异是？",
      "options": [
        {
          "key": "A",
          "text": "`dma_alloc_coherent` 返回的缓冲区默认配置为只读一致页，仅允许 CPU 写入而禁止外设 DMA 回写内存，因此只能用于发送方向（`DMA_TO_DEVICE`）单向传输"
        },
        {
          "key": "B",
          "text": "`dma_alloc_coherent` 分配非缓存或一致内存免手刷 Cache（适合长期共享）；`dma_map_single` 映射带 Cache 内存并在传输前后自动同步"
        },
        {
          "key": "C",
          "text": "`dma_map_single` 通过建立外设寄存器与磁盘 Swap 分区的直接映射来传输高速流式数据，传输期间不占用系统物理 DDR 内存，适合摄像头等大带宽场景"
        },
        {
          "key": "D",
          "text": "在 Linux 驱动中可直接将 `kmalloc` 返回的虚拟地址强转为整数写入 DMA 控制器源/目的寄存器，硬件总线会自动完成地址转换，无需调用 `dma_map` 系列接口"
        }
      ],
      "answer": "B",
      "explanation": "把你在 STM32H7 学过的两条 DMA+Cache 路线直接映射到 Linux 内核 API，瞬间融会贯通：\n- **`dma_alloc_coherent()`** ≈ STM32H7 里用 **MPU 把一片 SRAM 配成 Non-Cacheable**，用起来最省心免维护，缺点是 CPU 访问不走 Cache 略慢；\n- **`dma_map_single(..., DMA_TO_DEVICE / DMA_FROM_DEVICE)`** ≈ STM32H7 里保留 Cache 高速读写，但在 DMA 启停前后精准调用 **Clean / Invalidate**（Linux 封装成了 `dma_sync_single_for_device` / `dma_sync_single_for_cpu`）！\n注意 **D 错在两处致命错误**：DMA 硬件不认 CPU 的虚拟地址（只认物理/总线地址 `dma_addr_t`），且绕过 API 会彻底漏掉 Cache 同步！"
    },
    {
      "id": "v2-lnx-sync-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "spin_lock_irqsave",
        "自旋锁",
        "中断并发",
        "死锁"
      ],
      "question": "在 Linux 驱动中，同一个共享环形缓冲区既会被**进程上下文的 `read()`** 访问，又会被**硬件外设中断 ISR** 访问。为什么在进程上下文加锁时必须用 **`spin_lock_irqsave(&lock, flags)`**，而不能只用普通的 `spin_lock(&lock)`？",
      "options": [
        {
          "key": "A",
          "text": "若进程仅持普通 `spin_lock` 未关本地中断，被本核外设中断打断后 ISR 再抢同一把锁会原地死锁；`irqsave` 先保存并关闭本地中断再上锁，可防重入死锁"
        },
        {
          "key": "B",
          "text": "因为 `spin_lock_irqsave` 会在加锁同时通过多核核间中断（IPI）暂停所有 CPU 核心的调度与外设中断响应，从而实现全系统范围的绝对排他临界区"
        },
        {
          "key": "C",
          "text": "因为普通 `spin_lock()` 在竞争失败时会将当前进程切入不可中断睡眠状态等待解锁，若与硬中断共享同一把锁，会导致调度器在中断上下文触发崩溃"
        },
        {
          "key": "D",
          "text": "仅在单核处理器上才必须使用 `spin_lock_irqsave`；在 4 核 ARM SMP 平台上中断会由其他空闲核心响应，进程上下文用普通 `spin_lock()` 不会发生死锁"
        }
      ],
      "answer": "A",
      "explanation": "驱动并发必考场景！还原死锁瞬间：CPU 核 0 正在跑驱动 `read()`，拿了普通 `spin_lock(&lock)` 正在改环形缓冲头指针；下一纳秒，核 0 自己收到外设硬件中断跳进 ISR，ISR 也执行 `spin_lock(&lock)` 试图改缓冲尾指针——ISR 看到锁被占着就在核 0 上死等自旋，而持有锁的 `read()` 正被压在核 0 的中断栈底下永远没机会恢复去解锁，**核 0 当场永久锁死**（哪怕是 4 核 CPU，只要中断落到同一个核上立刻死锁，故 D 错）！所以凡是**进程上下文与硬中断共享的数据**，进程侧必须用 **`spin_lock_irqsave(&lock, flags)` / `spin_unlock_irqrestore(&lock, flags)`**（关闭本地核中断并保存原状态，类似你在 STM32 里保存/恢复 `PRIMASK`！）。"
    },
    {
      "id": "v2-lnx-sync-2",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "mutex",
        "spin_lock",
        "原子操作",
        "驱动选型"
      ],
      "question": "对比 Linux 内核驱动中三大并发原语——**原子变量（`atomic_t`）**、**自旋锁（`spinlock_t`）**、**互斥体（`struct mutex`）** 的最佳选用场景，下列说法准确的是？",
      "options": [
        {
          "key": "A",
          "text": "由于 `mutex` 在争锁失败时会引发上下文切换睡眠，因此在字符设备驱动的 `open()`、`read()` 与 `write()` 等系统调用处理函数中绝对禁止使用 `mutex`"
        },
        {
          "key": "B",
          "text": "`atomic_t` 基于硬件总线锁机制，可直接封装包含几十个字段的复杂设备状态结构体，在不使用互斥锁或自旋锁的情况下实现整块结构体的原子事务更新"
        },
        {
          "key": "C",
          "text": "单个整型计数或标志用 `atomic_t`；持锁极短或涉及中断上下文用 `spinlock_t`（禁睡眠）；持锁较长且仅在进程上下文（如读写 I2C 传感器）用 `mutex`"
        },
        {
          "key": "D",
          "text": "驱动读写耗时约 80ms 的 AHT20 传感器期间，为彻底杜绝总线并发与时序漂移，应全程持有 `spin_lock_irqsave` 关闭本地中断忙等直到 I2C 传输完成"
        }
      ],
      "answer": "C",
      "explanation": "把三种工具用在刀刃上：① `atomic_inc(&dev->open_cnt)` 保护单变量打开计数，单条硬件原子指令搞定；② `spinlock_t` 保护微秒级短链表操作或中断共享变量，**绝不能持自旋锁睡 80ms**（D 错——关中断自旋 80ms 整块板子系统时钟、网卡、看门狗全瘫痪！）；③ `mutex` 专保护进程上下文里的慢速长临界区（如 `open/read/write/ioctl` 访问 I2C/SPI 传感器，A 错——这些恰好都是可睡眠的进程上下文！）。"
    },
    {
      "id": "v2-lnx-sync-3",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "自旋锁",
        "copy_to_user",
        "睡眠禁忌",
        "驱动排错"
      ],
      "question": "在字符设备驱动 `.read()` 中，程序员先拿了一把自旋锁 `spin_lock(&dev->lock)`，接着在**尚未解锁**的情况下直接调用 `copy_to_user(buf, dev->data, len)` 把数据拷回用户空间。代码静态审查立刻将其标为高危 Bug，原因是？",
      "options": [
        {
          "key": "A",
          "text": "`copy_to_user` 在拷贝完成后会自动释放当前进程持有的所有内核自旋锁，导致驱动后续执行 `spin_unlock(&dev->lock)` 时触发重复解锁异常"
        },
        {
          "key": "B",
          "text": "问题仅在于普通 `spin_lock` 未屏蔽本地中断，只要将锁替换为 `spin_lock_irqsave` 保护临界区，即可在持锁状态下安全调用 `copy_to_user` 完成拷贝"
        },
        {
          "key": "C",
          "text": "持有自旋锁期间 CPU 会临时关闭用户态页表映射权限，导致 `copy_to_user` 无法访问用户空间地址并直接返回 0，造成应用层永远读不到有效数据"
        },
        {
          "key": "D",
          "text": "`copy_to_user` 访问用户态缓冲区时可能触发缺页异常并导致睡眠调度，而持有自旋锁期间处于原子上下文严禁睡眠，极易引发内核崩溃或死锁"
        }
      ],
      "answer": "D",
      "explanation": "高级 Linux 驱动工程师一眼就能抓出的隐蔽炸弹！只要用户态传进来的 `buf` 恰好刚被换出到磁盘或还没建物理页映射，`copy_to_user()` 就会触发**缺页异常并进入睡眠等待磁盘/分配物理页**——而此时你手里还攥着一把 `spin_lock`（禁止抢占甚至关着中断）！轻则触发 `BUG: sleeping function called from invalid context`，重则直接整机死锁！正确姿势：**持自旋锁期间把数据快速 `memcpy` 到驱动的局部小缓冲/临时内核缓冲 → 立刻 `spin_unlock` 放锁 → 在无锁的普通进程上下文里再调 `copy_to_user`！**"
    },
    {
      "id": "v2-lnx-iorm-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "ioremap",
        "MMU",
        "物理地址",
        "寄存器访问"
      ],
      "question": "在 STM32 裸机里你可以直接写 `*(volatile uint32_t *)0x40020014 = 1;` 操作 GPIO 寄存器，但在跑 Linux 的 Cortex-A 开发板驱动里，直接解引用数据手册上的外设物理地址（如 `0x0209C000`）会立刻触发内核 Oops 崩溃。必须先调用什么接口，原因是什么？",
      "options": [
        {
          "key": "A",
          "text": "ARM Cortex-A 处理器对外设寄存器采用独立于内存空间的 I/O 端口编址模式，驱动不能直接解引用内存地址，必须调用 `inb()/outb()` 专用端口指令完成读写"
        },
        {
          "key": "B",
          "text": "Linux 内核出于硬件安全隔离考虑，禁止驱动在 C 代码中通过指针读写外设寄存器，所有寄存器访问都必须经由 `/sys` 或设备树动态属性节点间接代理完成"
        },
        {
          "key": "C",
          "text": "开启 MMU 后内核同样用虚拟地址，须先用 `ioremap()`/`devm_ioremap_resource()` 映射物理地址，再用 `readl()/writel()` 读写"
        },
        {
          "key": "D",
          "text": "无需调用 `ioremap()` 建立内核页表，只要给数据手册中的外设物理地址加上 `volatile` 与 `__iomem` 修饰并关闭编译器重排优化，即可直接穿透 MMU 读写寄存器"
        }
      ],
      "answer": "C",
      "explanation": "这是 STM32 裸机转 Linux 驱动第一个观念跨越！STM32 没有 MMU，CPU 发出的地址直通物理总线；而 Linux 一启动就打开了 **MMU**，连内核自己发出的地址也全都是**虚拟地址**！数据手册里写的 GPIO 基地址 `0x0209C000` 是物理地址，还没建页表映射就直接解引用必然触发页表缺页 Oops！调用 **`void __iomem *base = devm_ioremap_resource(&pdev->dev, res);`** 为这段物理外设建立**非缓存（Device/Uncached）**内核页表映射，再用标准 I/O 宏 **`readl(base + offset)` / `writel(val, base + offset)`**（内部自带 `volatile` 和内存屏障！）安全操作寄存器！"
    },
    {
      "id": "v2-lnx-iorm-2",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "devm",
        "资源托管",
        "防泄漏",
        "驱动规范"
      ],
      "question": "现代 Linux 驱动里满屏都是 **`devm_kzalloc()`、`devm_ioremap_resource()`、`devm_request_irq()`、`devm_gpiod_get()`** 这类带 `devm_` 前缀的接口。相比传统的 `kzalloc/ioremap/request_irq`，`devm_` 的核心工程价值是？",
      "options": [
        {
          "key": "A",
          "text": "将资源生命周期与 `struct device` 绑定：无论 `probe()` 中途失败返回还是 `remove()` 卸载，内核均自动按逆序释放资源，简化错误处理并防泄漏"
        },
        {
          "key": "B",
          "text": "`devm_` 托管的资源会被永久缓存到内核全局对象池中，即使执行 `rmmod` 卸载驱动也不会立即释放，从而大幅缩短下次重新加载驱动时的初始化耗时"
        },
        {
          "key": "C",
          "text": "`devm_` 接口会优先从片内紧耦合 SRAM 或保留高速缓存池中为驱动分配内存与描述符，因此寄存器访问和数据结构读写速度比传统 `kzalloc` 显著提升"
        },
        {
          "key": "D",
          "text": "通过 `devm_request_irq()` 注册的中断处理函数默认由内核封装在可抢占进程上下文中运行，驱动开发者可在硬中断回调函数里直接调用 `msleep()` 睡眠"
        }
      ],
      "answer": "A",
      "explanation": "`devm` = **Device Managed（设备托管资源）**，堪称 Linux 内核用纯 C 语言实现的“半自动 RAII 析构机制”！过去写个复杂 `probe()` 光是尾部 `goto err_irq → err_map → err_mem` 的错误处理就占 100 行还老忘释放；全换 `devm_*` 后，`probe()` 哪一步失败直接 `return ret;`，驱动卸载时 `remove()` 甚至几乎可以空着，内核顺着设备节点挂的资源链表自动逆序全清干净，既简洁又绝不泄漏！"
    },
    {
      "id": "v2-lnx-iorm-3",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "readl",
        "writel",
        "内存屏障",
        "寄存器访问"
      ],
      "question": "在 Linux 驱动拿到了 `ioremap` 返回的 `void __iomem *reg` 后，内核规范要求使用 **`readl(reg)` / `writel(val, reg)`** 访问外设寄存器，而不是直接解引用 `*(volatile uint32_t *)reg`。除了大小端转换外，`readl/writel` 多做了哪项关键保障？",
      "options": [
        {
          "key": "A",
          "text": "`writel()` 在向寄存器写入数据前会自动执行硬件总线校验与地址合法性检查，若目标外设时钟未开启则直接返回错误码而不会触发总线异常"
        },
        {
          "key": "B",
          "text": "`readl()` 在读取 32 位硬件寄存器值后会自动完成内核态与用户态地址空间转换，驱动可直接将结果写入用户态指针而无需调用 `copy_to_user`"
        },
        {
          "key": "C",
          "text": "`writel()` 写入外设控制寄存器后会自动插入毫秒级微睡眠等待外设状态位就绪，确保低速外设完成内部状态切换后再继续执行后续驱动指令"
        },
        {
          "key": "D",
          "text": "内置架构相关内存屏障（如 ARM `dmb`/`dsb`），确保对多个外设寄存器的读写严格按代码顺序落盘硬件总线，不被乱序重排"
        }
      ],
      "answer": "D",
      "explanation": "回忆我们在 C 模块讲过的要点：外设寄存器写入往往有严格时序依赖（例如先填 DMA 源/目的地址寄存器，**最后**再写控制寄存器的启动位 `EN=1`！）。如果在弱内存序的 ARM Cortex-A 上直接用 `*(volatile uint32_t *)`，`volatile` 只防编译器重排，拦不住硬件总线写缓冲重排，万一 `EN=1` 先到硬件，DMA 直接搬飞！`writel()` 在写出前自带写内存屏障（`__iowmb()`），保证前置配置 100% 落盘后才触发启动位，跨架构（ARM/RISC-V/x86）100% 可移植！"
    },
    {
      "id": "v2-lnx-wait-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "等待队列",
        "wait_event_interruptible",
        "阻塞IO",
        "驱动"
      ],
      "question": "写一个按键或传感器字符设备驱动的 `.read()` 时，如果当前还没有新数据到达（且用户以默认阻塞模式打开），驱动该如何既不空耗 CPU、又能在硬件中断到来有数据时立刻唤醒读取？",
      "options": [
        {
          "key": "A",
          "text": "在 `.read()` 中调用 `mdelay(1000)` 忙等 1 秒留出采样裕量，若超时后仍未收到有效硬件数据，则直接向用户态填充并返回全 0 缓冲以防止应用阻塞"
        },
        {
          "key": "B",
          "text": "`.read()` 调 `wait_event_interruptible(wq, cond)` 睡眠；中断置位后调 `wake_up_interruptible(&wq)` 唤醒"
        },
        {
          "key": "C",
          "text": "在 `.read()` 中写 `while (!dev->has_data) cpu_relax();` 持续轮询状态位，既能省去等待队列调度开销，又能在低功耗状态下以最快延迟捕获硬件中断"
        },
        {
          "key": "D",
          "text": "在 `.read()` 中先关闭本地全局中断再调用 `schedule()` 挂起当前线程，直到硬件产生外部中断或用户按下 Ctrl+C 终止进程后才恢复上下文继续执行"
        }
      ],
      "answer": "B",
      "explanation": "这就是 Linux 驱动里**阻塞 I/O** 的标准拍档（对应你 FreeRTOS 里任务调 `xSemaphoreTake` 阻塞、ISR 调 `xSemaphoreGiveFromISR` 唤醒！）：\n- `.read()` 检查若打开标志带 **`O_NONBLOCK`** 且无数据，立刻返回 **`-EAGAIN`**（非阻塞模式）；\n- 否则调 **`wait_event_interruptible(wq, cond)`** 把进程干净睡进等待队列（`interruptible` 允许用户按 Ctrl+C 发信号中断等待返回 `-ERESTARTSYS`，防止像 `uninterruptible` D 状态那样连 `kill -9` 都杀不死！）；\n- 中断到来准备好数据后一句 `wake_up_interruptible(&wq)` 瞬间叫醒进程拷数据返回！"
    },
    {
      "id": "v2-lnx-wait-2",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "poll",
        "epoll",
        "等待队列",
        "驱动接口"
      ],
      "question": "当用户态应用使用 `select()`、`poll()` 或 `epoll_wait()` 同时监听你的自定义传感器驱动 `/dev/my_sensor` 以及网络 Socket 时，驱动的 `file_operations` 必须实现 `.poll` 回调函数。关于驱动 `.poll` 函数的核心职责，下列说法完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`poll_wait()` 的核心作用是令当前驱动进程立刻进入可中断睡眠状态等待硬件数据到达，因此驱动只需调用它而无需再自行判断数据状态与返回事件掩码"
        },
        {
          "key": "B",
          "text": "只要字符设备驱动已经正确实现了阻塞版 `.read()` 与等待队列，Linux VFS 就能自动代理支持用户态 `select`/`poll`/`epoll_wait`，无需额外编写 `.poll` 回调"
        },
        {
          "key": "C",
          "text": "调用 `poll_wait(filp, &dev->wq, wait)` 将等待队列登记到轮询表（不在此处阻塞），随即检查就绪状态并返回 `EPOLLIN | EPOLLRDNORM` 等掩码"
        },
        {
          "key": "D",
          "text": "在 `.poll` 函数内部直接调用 `wait_event_interruptible()` 让进程进入睡眠阻塞，直到硬件外设产生中断唤醒并准备好可读数据后再返回对应的事件掩码"
        }
      ],
      "answer": "C",
      "explanation": "Linux 驱动面试顶级区分题！**`poll_wait()` 这个名字极具误导性——它根本不会阻塞等待（A 错）！** 设想用户态同时用 `epoll` 监听 100 个 fd，如果第 1 个驱动的 `.poll` 自己睡死了，后面 99 个 fd 压根没法去查！所以驱动 `.poll` 只干两件极快的事：① 调 `poll_wait(filp, &dev->wq, wait)` 把自己设备的等待队列头登记到 `select/epoll` 的监视表里（以便将来中断调用 `wake_up` 时能顺藤摸瓜通知 `epoll`）；② 检查现在有没有可读/可写数据，有就返回 `EPOLLIN`/`EPOLLOUT` 掩码，没有就返回 `0` 立刻退出，真正统一的睡眠由外层 `select/poll/epoll` 统一托管！"
    },
    {
      "id": "v2-lnx-wait-3",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "不可中断睡眠",
        "D状态",
        "wait_event",
        "排错"
      ],
      "question": "在嵌入式 Linux 调试驱动时，用 `ps aux` 看到某个测试进程状态显示为 **`D`（Uninterruptible Sleep，不可中断睡眠）**，哪怕敲 `kill -9 <pid>` 也纹丝不动杀不死。最可能的原因是？",
      "options": [
        {
          "key": "A",
          "text": "进程状态 `D` 代表当前正处于内核态调试挂起模式（Debug），通常说明后台有 GDB 或 `kgdb` 附加了断点并接管了全部信号，因此屏蔽了外部 `kill -9`"
        },
        {
          "key": "B",
          "text": "进程状态 `D` 表示该进程正处于高优先级实时调度态并满载占用 100% CPU 执行密集运算，调度器暂时无法抢占该核心以投递并处理待决的 `SIGKILL` 信号"
        },
        {
          "key": "C",
          "text": "进程在驱动内核态进入了不可中断等待（如 `wait_event` 或死锁的硬件 I/O）而不响应信号，须等底层 I/O 返回或超时后才处理 `SIGKILL`"
        },
        {
          "key": "D",
          "text": "该进程已退出并沦为僵尸进程（Zombie），因为父进程未调用 `waitpid()` 回收其退出状态与进程控制块，所以向其发送 `kill -9` 无法将其从进程表清除"
        }
      ],
      "answer": "C",
      "explanation": "记牢 `ps` 状态码里的四个高频字母：**`R`**（运行/就绪）、**`S`**（可中断睡眠，响应信号）、**`D`**（不可中断睡眠，保护关键磁盘/硬件 I/O 事务不被信号半路打断破坏数据——连 `kill -9` 都要排队等它退出 `D` 态才生效，所以写普通外设驱动等待事件尽量用 **`wait_event_interruptible`** + 超时版 **`wait_event_interruptible_timeout`**，避免硬件没回响应把进程焊死在 `D` 态！）、**`Z`**（僵尸态）。"
    },
    {
      "id": "v2-lnx-sub-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "Linux内核",
        "五大子系统",
        "架构"
      ],
      "question": "200 页 PDF《操作系统篇》第 43 题提到 Linux 内核的经典体系架构。下列哪一项完整概括了 Linux 内核的 **五大核心子系统**？",
      "options": [
        {
          "key": "A",
          "text": "仅包含中断控制器驱动与串口控制台驱动两大底层模块，内存分页、进程调度与网络协议栈均交由用户态守护进程实现"
        },
        {
          "key": "B",
          "text": "进程调度（PM）、内存管理（MM）、虚拟文件系统（VFS）、网络协议栈（NET）、进程间通信（IPC）（及设备驱动框架）"
        },
        {
          "key": "C",
          "text": "GCC 交叉编译器、GDB 远程调试器、Bash 命令行解释器、Vim 文本编辑器与 Makefile 自动化构建系统"
        },
        {
          "key": "D",
          "text": "U-Boot 引导加载程序、BusyBox 根文件系统工具集、glibc 标准运行库、Qt 图形框架与 Python 解释器"
        }
      ],
      "answer": "B",
      "explanation": "分清 **Linux 内核（Kernel）** 与 **完整 Linux 操作系统**（内核 + Shell + 根文件系统 + 用户态应用程序/库）的边界！C 和 D 里列的 GCC、Bash、BusyBox、glibc 全都属于**用户态**软件，绝不是 Linux 内核子系统；内核核心正是 PM（进程管理）、MM（内存管理）、VFS（虚拟文件系统）、NET（网络协议栈）、IPC 及庞杂的设备驱动子系统。"
    },
    {
      "id": "v2-lnx-sub-2",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "宏内核",
        "微内核",
        "Linux架构",
        "RTOS"
      ],
      "question": "Linux 内核属于经典的 **宏内核（Monolithic Kernel，带可动态加载 `.ko` 模块）**，而 QNX、seL4 等属于 **微内核（Microkernel）**。对比两者的核心权衡，下列说法准确的是？",
      "options": [
        {
          "key": "A",
          "text": "宏内核将调度、文件系统、网络与驱动放于同一内核空间，直接调用性能高但单驱动崩溃可拖垮整机；微内核将驱动移至用户态，隔离度高但 IPC 开销大"
        },
        {
          "key": "B",
          "text": "微内核把设备驱动和文件系统拆分到独立的用户态服务进程后，硬件中断与数据读写无需经过内核特权态中转，因此驱动访问硬件的吞吐性能远高于宏内核"
        },
        {
          "key": "C",
          "text": "Linux 从 3.x 版本起已全面重构为纯微内核架构，不仅所有字符与块设备驱动运行在独立用户态进程，连 ext4 文件系统和 TCP/IP 协议栈也通过 IPC 通信"
        },
        {
          "key": "D",
          "text": "宏内核因为把全部核心服务与驱动程序静态耦合在单一地址空间，所以不支持动态模块热插拔，每新增一个外设驱动都必须重编整个内核镜像并重启系统"
        }
      ],
      "answer": "A",
      "explanation": "一句话抓住本质：**宏内核用“同住一室”换极致性能，微内核用“分房隔离”换极致容错安全**！Linux 聪明地在宏内核上引入了 **LKM（可加载内核模块 `.ko`）**，既享有了宏内核零 IPC 开销的超高吞吐，又能像搭积木一样 `insmod/rmmod` 动态热插拔驱动（故 D 错）；但也正因驱动跟内核同在最高特权级，你写的一行野指针驱动代码就能直接让整台 Linux 蓝屏 Oops，这也是写 Linux 驱动格外强调严谨的原因！"
    },
    {
      "id": "v2-lnx-ubt-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "U-Boot",
        "关闭Cache",
        "启动内核",
        "MMU"
      ],
      "question": "200 页 PDF《硬件篇》第 17 题高频原题：U-Boot 在准备跳转启动 Linux 内核（执行 `bootz` / `bootm`）前的最后一步，为什么必须遵循 ARM Linux 启动规范 **关闭 MMU 和 D-Cache（并 Clean/Invalidate Cache）**？",
      "options": [
        {
          "key": "A",
          "text": "因为 Linux 内核启动后会全程以物理地址直通模式运行并完全禁用硬件缓存，所以必须由 U-Boot 在跳转前永久关闭 MMU 与 D-Cache 以防总线冲突"
        },
        {
          "key": "B",
          "text": "关闭 D-Cache 与 MMU 是为了将片内 Cache SRAM 临时释放并合并到外部 DDR 地址空间中，防止解压后的大型 Linux 内核镜像因内存不足而覆盖设备树"
        },
        {
          "key": "C",
          "text": "因为 ARM 架构在开启 D-Cache 和 MMU 时无法执行跨地址空间的无条件跳转指令，必须先关闭二者才能将 PC 指针安全切换到内核入口物理地址"
        },
        {
          "key": "D",
          "text": "内核自解压与早期汇编按物理地址运行且尚未建好内核页表；若残留 U-Boot 旧页表或未刷回 DDR 的脏 D-Cache，会导致取指或读写错乱甚至卡死"
        }
      ],
      "answer": "D",
      "explanation": "把 STM32 Bootloader 跳 APP 前要清场关中断的直觉直接迁移过来！U-Boot 刚把几 MB 的内核 `zImage` 和 `.dtb` 从 eMMC 搬进 DDR，如果开着 Write-Back D-Cache 却不 Clean 刷回物理 DDR、不关 D-Cache/MMU 就直接跳进内核：① 部分内核字节还滞留在 U-Boot 的 D-Cache 里没落盘 DDR，内核一跑直接读到残缺指令；② 内核入口早期汇编要自己从零建立全新的 3GB/1GB 内核页表，带着 U-Boot 的临时旧 MMU 映射必飞！所以规范要求进内核前：**关中断、关 MMU、Clean 并关闭 D-Cache（I-Cache 可开可关，但须 Invalidate）**！"
    },
    {
      "id": "v2-lnx-ubt-2",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "U-Boot",
        "内核传参",
        "bootargs",
        "DTB"
      ],
      "question": "U-Boot 跳转到 32 位 ARM Linux 内核入口 `theKernel(0, machid, dtb_addr)` 时，是如何把“根文件系统位置、控制台串口波特率（`bootargs`）以及板级硬件信息”传递给内核的？",
      "options": [
        {
          "key": "A",
          "text": "U-Boot 在倒计时结束后经由调试串口将 `bootargs` 与板级参数发送至宿主机缓存，待 Linux 内核拉起串口驱动后再通过控制台交互协议回传参数列表"
        },
        {
          "key": "B",
          "text": "Linux 内核不依赖 U-Boot 传参，`console=` 串口波特率及 `root=` 根分区路径均在内核 `menuconfig` 与芯片熔丝位中出厂写死，启动阶段不可动态修改"
        },
        {
          "key": "C",
          "text": "U-Boot 将启动参数与硬件映射表序列化为固定名称的文本配置文件存入根分区，待 Linux 内核完成 VFS 初始化后再自行挂载分区并通过文件接口解析读取"
        },
        {
          "key": "D",
          "text": "U-Boot 将 `bootargs` 写入 `.dtb` 的 `/chosen` 节点，跳转时经 `R0=0`、`R1=机器ID`、`R2=DTB物理地址` 交给内核（旧板用 ATAG）"
        }
      ],
      "answer": "D",
      "explanation": "200 页 PDF《硬件篇》第 15~16 题原题！对照 C 语言的 ARM AAPCS 规则（前 3 个参数放 `R0, R1, R2`！）瞬间打通：U-Boot 调用函数指针 `kernel_entry(0, machid, r2)` 时，`R0` 固定为 0、`R1` 为架构 ID（用设备树时基本忽略）、**`R2` 精准放着内存中 `.dtb`（设备树二进制，含 U-Boot 动态塞进去的 `/chosen` 启动参数 `bootargs` 和内存大小）的物理首地址**！内核醒来第一眼读 `R2` 就拿到了全套硬件地图和 `console=ttymxc0,115200 root=/dev/mmcblk1p2`！"
    },
    {
      "id": "v2-lnx-rfs-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "根文件系统",
        "RootFS",
        "目录结构",
        "Linux启动"
      ],
      "question": "200 页 PDF《操作系统篇》第 40 题：为什么光有 Linux 内核镜像 `zImage` 和设备树 `.dtb` 还不能跑出一个可用的嵌入式 Linux 系统，必须再配一个 **根文件系统（RootFS）**？",
      "options": [
        {
          "key": "A",
          "text": "内核仅管硬件与调度，不含用户态程序；RootFS 提供 `/` 目录、`/sbin/init`、`/lib` 库、`/bin` 工具、`/etc` 配置及 `/dev` 挂载点"
        },
        {
          "key": "B",
          "text": "因为 Linux 内核的设备枚举与早期初始化脚本依赖用户态解释器运行，若缺少根文件系统中的 Python 引擎与基础运行库，内核自身也无法完成底层驱动加载"
        },
        {
          "key": "C",
          "text": "根文件系统主要用于存放桌面图形界面资源与用户态展示程序，对于无屏幕、仅需串口终端交互的工业嵌入式 Linux 设备，仅靠 `zImage` 与 `.dtb` 即可完整启动运行"
        },
        {
          "key": "D",
          "text": "根文件系统专门存放 ARM 处理器指令译码微码与片上控制器引导固件，若未在内核启动初期挂载根文件系统并加载底层微码表，CPU 将无法正常执行内存访问"
        }
      ],
      "answer": "A",
      "explanation": "极好理解的比喻：Linux 内核是空荡荡的高精尖工厂厂房和水电基础设施，**根文件系统（RootFS）**才是厂房里的第一个厂长（`/sbin/init`）、工具箱（`/bin` 里的 `ls/sh/ifconfig`）、零件库（`/lib` 里的 `libc.so`）和车间配置文件（`/etc/inittab`、`/etc/fstab`）！没有 RootFS，内核初始化完找不到 `/sbin/init` 只能直接 `Kernel Panic` 罢工！"
    },
    {
      "id": "v2-lnx-rfs-2",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "BusyBox",
        "根文件系统",
        "软链接",
        "嵌入式裁剪"
      ],
      "question": "在资源紧张的嵌入式 Linux 开发板上（Flash 仅几十 MB），为什么 99% 的精简根文件系统都用 **BusyBox**（号称“嵌入式 Linux 的瑞士军刀”）来提供 `ls`、`cp`、`sh`、`mount`、`ifconfig` 等上百个命令？它是怎么做到把上百个命令塞进不到 2MB 体积里的？",
      "options": [
        {
          "key": "A",
          "text": "将上百个常用工具的精简实现编进单个可执行文件 `/bin/busybox`，再为 `ls`/`sh`/`mount` 等建软链接，运行时据 `argv[0]` 决定执行哪个命令"
        },
        {
          "key": "B",
          "text": "BusyBox 利用 ARM 处理器内置的硬件指令流压缩引擎，把完整的 GNU Coreutils 套件与标准库无损压缩为单一镜像并在运行时由内核逐指令实时解压执行"
        },
        {
          "key": "C",
          "text": "BusyBox 仅在本地保留极小的命令索引桩，当嵌入式开发板在终端输入 `ls` 或 `ifconfig` 时，后台守护进程会实时从局域网或云端镜像按需拉取工具执行"
        },
        {
          "key": "D",
          "text": "BusyBox 实质上是一个极简内核微子系统，它把 `ls`、`cp`、`mount` 等基础命令直接编进 Linux 内核态执行，从而省去了用户态 ELF 可执行文件与动态库开销"
        }
      ],
      "answer": "A",
      "explanation": "去嵌入式开发板敲一下 `ls -l /bin`，满屏都是 `ls -> busybox`、`cp -> busybox`、`sh -> busybox`！把上百个小工具共用的参数解析、字符串处理、文件读写代码只编译一份放进同一个二进制 `busybox` 里，利用我们在模块 5 学过的**符号链接（软链接）**指向它，启动时 `main(int argc, char *argv[])` 看一眼 `argv[0]` 是 `\"ls\"` 就跳去跑 `ls_main()`，是 `\"mount\"` 就跑 `mount_main()`，瞬间把几百 MB 的 GNU Coreutils 压缩到不到 1~2MB！"
    },
    {
      "id": "v2-lnx-mod-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "内核模块",
        "insmod",
        "modprobe",
        "rmmod"
      ],
      "question": "在嵌入式 Linux 调试驱动模块 `.ko` 时，对比加载模块的 **`insmod`** 与 **`modprobe`** 两条命令，最关键的区别是？",
      "options": [
        {
          "key": "A",
          "text": "`modprobe` 只能用于查询模块版本信息与卸载依赖树，无法在系统运行时直接加载新驱动，新增 `.ko` 模块仍须先写入配置文件并重启 Linux 内核才能生效"
        },
        {
          "key": "B",
          "text": "`insmod` 仅加载指定的单个 `.ko` 文件，缺前置依赖模块会直接报未知符号失败；`modprobe` 会查询 `modules.dep` 自动按序加载全部依赖模块"
        },
        {
          "key": "C",
          "text": "`insmod` 主要用于从内核卸载并清理不再使用的 `.ko` 驱动模块，而 `modprobe` 则是交叉编译阶段用来把多个驱动源码文件打包链接为 `.ko` 模块的工具"
        },
        {
          "key": "D",
          "text": "`insmod` 加载的驱动程序以受限权限运行在用户态沙箱中适合快速调试，只有通过 `modprobe` 校验签名后加载的 `.ko` 模块才会被放入内核特权空间执行"
        }
      ],
      "answer": "B",
      "explanation": "实操排查速记：`insmod ./my_aht20.ko` 适合开发阶段在当前目录快速加载自测单个独立模块（不查依赖）；而生产系统里驱动层层依赖（比如某传感器模块依赖 `i2c-core.ko` 和 `industrialio.ko`），用 **`modprobe my_aht20`**（配合 `depmod` 生成的依赖表）自动把一串依赖全拉起来，卸载用 `rmmod` / `modprobe -r`，查看已加载模块用 `lsmod`！"
    },
    {
      "id": "v2-lnx-mod-2",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "内核模块",
        "EXPORT_SYMBOL",
        "MODULE_LICENSE",
        "GPL"
      ],
      "question": "编写 Linux 内核驱动 `.ko` 模块时，文件末尾几乎必写 `MODULE_LICENSE(\"GPL\");`；若想让模块 A 里的函数能被另一个内核模块 B 调用，必须使用 `EXPORT_SYMBOL(fn)` 或 `EXPORT_SYMBOL_GPL(fn)`。如果漏写了 `MODULE_LICENSE(\"GPL\")`，加载模块时最常遇到什么问题？",
      "options": [
        {
          "key": "A",
          "text": "漏写许可证声明会触发交叉编译器 `arm-linux-gnueabihf-gcc` 的版权校验拦截，在源码编译成 `.o` 目标文件的阶段就会直接中断并拒绝生成 `.ko` 模块"
        },
        {
          "key": "B",
          "text": "内核会被标为 `tainted`，且无法链接 `EXPORT_SYMBOL_GPL` 导出的核心接口（如 `class_create`），加载时直接报 `Unknown symbol` 失败"
        },
        {
          "key": "C",
          "text": "漏写许可证后内核仍会正常加载该模块并解析全部导出符号，但为了防止闭源驱动破坏系统稳定，调度器会强制将其降级至用户态低优先级线程中隔离运行"
        },
        {
          "key": "D",
          "text": "`MODULE_LICENSE(\"GPL\")` 仅用于写入 `.modinfo` 节区供 `modinfo` 命令查阅版权归属，漏写不会影响任何内核符号解析，也不会对 `insmod` 加载造成阻碍"
        }
      ],
      "answer": "B",
      "explanation": "初写 Linux 驱动的经典踩坑！内核里大量现代核心 API（如 `class_create`、`device_create`、`devm_gpiod_get` 等）都是用 **`EXPORT_SYMBOL_GPL`** 导出的——内核模块加载器明确检查你有没有声明 GPL 兼容许可证，没写就直接拒绝解析这些符号，报 `Unknown symbol in module` 根本 `insmod` 不进去！记住每个驱动标准三件套：`module_init()`、`module_exit()`、`MODULE_LICENSE(\"GPL\")`！"
    },
    {
      "id": "v2-lnx-bus-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "I2C子系统",
        "驱动分层",
        "i2c_adapter",
        "i2c_driver"
      ],
      "question": "对照你在 STM32F103 裸机监测项目里做的“I2C 读写原语与 AHT20/BH1750 器件层分离”，Linux 内核的 **I2C 子系统** 也采用了几乎完全一致的三层解耦架构，它把驱动优雅拆成了哪三层？",
      "options": [
        {
          "key": "A",
          "text": "I2C 驱动仅在内核中保留基础总线时钟使能，具体寄存器读写与传感器协议解析全交由用户态 Python 脚本直接操作物理地址完成，内核不包含统一 I2C 子系统"
        },
        {
          "key": "B",
          "text": "控制器层（`i2c_adapter`/`i2c_algorithm`）、核心层（`i2c-core`）与设备驱动层（`i2c_driver` 管具体传感器协议）"
        },
        {
          "key": "C",
          "text": "Linux 内核并未对 I2C 驱动做控制器与器件解耦，每更换一款 NXP、瑞芯微或全志平台，都必须把底层寄存器时序与 `aht20.c` 传感器协议全部推倒重写"
        },
        {
          "key": "D",
          "text": "参照网络协议栈标准拆分为应用展示层、字节流传输层与差分物理层，所有板载 I2C 传感器驱动都必须封装为标准网络套接字接口才能向用户态上报采样值"
        }
      ],
      "answer": "B",
      "explanation": "看到这个映射你会彻底爱上 Linux 驱动框架！你在 STM32 裸机里自己悟出来的 **`i2c_ops_t`（底层读写原语）+ `aht20.c/bh1750.c`（器件层）**，在 Linux 内核里就是现成的工业标准：**芯片原厂已经帮你把 `i2c_adapter`（SoC I2C 控制器驱动）写死了**，你作为传感器应用/驱动工程师，只需要在设备树里挂个 `aht20@38`，写一个纯粹硬件无关的 `i2c_driver`（调内核统一的 `i2c_transfer()` / `i2c_smbus_*()` 收发字节），今天跑在 NXP i.MX6ULL 上，明天换瑞芯微 RK3568，你的 `aht20_drv.c` **一行代码都不用改**！SPI 子系统（`spi_controller` + `spi_core` + `spi_driver`）也是完全一样的套路！"
    },
    {
      "id": "v2-lnx-bus-2",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "I2C",
        "i2c-dev",
        "用户态驱动",
        "IIO子系统"
      ],
      "question": "在嵌入式 Linux 板上快速验证一颗新买回来的 AHT20 或 BH1750 I2C 传感器硬件是否正常（或者做轻量应用），除了手写一个完整的内核 `.ko` 字符驱动，哪两种更高效的标准 Linux 方案在实战中最常用？",
      "options": [
        {
          "key": "A",
          "text": "Linux 出于总线安全隔离考虑禁止用户态经由 `/dev/i2c-N` 直接收发 I2C 帧，验证新传感器硬件通信是否正常只能先编写完整 `.ko` 驱动或依赖示波器排查"
        },
        {
          "key": "B",
          "text": "只需把 AHT20 或 BH1750 传感器通过转接板连入开发板任意 USB 接口，Linux USB 大容量存储驱动就会自动将其枚举为块设备并以文本文件形式导出温湿度"
        },
        {
          "key": "C",
          "text": "Linux 内核本身不提供 I2C 总线地址扫描工具，若要确认总线上挂载的从机地址是否应答 ACK，只能先在裸机或 U-Boot 环境下单独烧写测试固件进行探测"
        },
        {
          "key": "D",
          "text": "快速验证用用户态 `/dev/i2c-N`（`i2c-dev` 配 `i2cdetect`/`i2cget`）直接读写；产品化驱动则常接入内核 IIO 或 hwmon 子系统"
        }
      ],
      "answer": "D",
      "explanation": "非常接地气的嵌入式 Linux 现场调试技巧！拿到新板子第一件事永远是敲一句 **`i2cdetect -y 1`**——瞬间扫出整个 I2C-1 总线上所有应答 ACK 的 7 位地址（看见 `38` 和 `23` 亮出来，硬件供电、上拉、接线 5 秒验收完毕！）；然后甚至可以先用 C/Python 打开 `/dev/i2c-1` 调 `ioctl(fd, I2C_SLAVE, 0x38)` 把传感器时序全调通，再沉淀成标准的内核 **IIO / hwmon** 驱动（直接通过 `/sys/bus/iio/devices/...` 优雅导出温度/湿度/光照数值，免去自己从零造字符设备轮子！）。"
    },
    {
      "id": "v2-lnx-irq-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "request_irq",
        "共享中断",
        "IRQF_SHARED",
        "dev_id"
      ],
      "question": "在 Linux 驱动中调用 `request_irq(irq, handler, flags, name, dev_id)` 注册中断时，如果多个外设共用同一根物理中断线（设置了 **`IRQF_SHARED`** 标志），关于 `dev_id` 参数与中断处理函数返回值，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "共享中断的 `dev_id` 必须统一传入 `NULL`，这样内核才能把同一根物理 IRQ 线上挂载的所有驱动视作一个整体，在任意模块卸载时一次性统一释放中断线"
        },
        {
          "key": "B",
          "text": "共享中断一经 `request_irq()` 注册成功便由内核长期接管，即便驱动模块执行 `rmmod` 卸载也不应调用 `free_irq()`，以免误关同线其他外设的共享中断使能"
        },
        {
          "key": "C",
          "text": "`dev_id` 须唯一非空（供 `free_irq` 精准区分注销）；`handler` 先查自家硬件状态位，非己触发返 `IRQ_NONE`，己触发处理完返 `IRQ_HANDLED`"
        },
        {
          "key": "D",
          "text": "当共享中断线电平拉有效时，内核中断控制器驱动会自动提前识别出具体的触发外设，仅回调那一家驱动的 `handler`，因此驱动内无需再读取硬件状态寄存器"
        }
      ],
      "answer": "C",
      "explanation": "共享中断时，物理 IRQ 线一拉有效，内核也不知道挂在这根线上的设备 A、B、C 到底是谁触发的，只能把注册在这条线上的所有 `handler` 挨个问一遍！所以每家 `handler` 开头第一件事就是查自家硬件的中断状态寄存器：没置位就立刻干脆返回 **`IRQ_NONE`** 让下家认领，置位了才清标志处理并返回 **`IRQ_HANDLED`**；卸载时也靠唯一的 `dev_id`（通常是你设备的私有结构体指针 `struct my_dev *`）精准摘掉自己那条表项而不误伤邻居！"
    },
    {
      "id": "v2-lnx-irq-2",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "request_threaded_irq",
        "中断线程化",
        "I2C传感器",
        "Linux驱动"
      ],
      "question": "假设一颗外部 I2C 加速度计/光照传感器有一根 `INT` 中断脚连到嵌入式 Linux 的 GPIO 上，传感器触发中断后，驱动需要**通过 I2C 总线读取传感器的中断状态与采样寄存器**（注意 Linux 的 `i2c_transfer()` 内部会睡眠等待 I2C 传输完成！）。最简洁优雅的现代内核中断注册接口是？",
      "options": [
        {
          "key": "A",
          "text": "使用普通 `request_irq()` 注册硬中断，在 `handler` 顶半部里直接调用阻塞版 `i2c_transfer()` 同步等待总线读完传感器寄存器后再返回 `IRQ_HANDLED`"
        },
        {
          "key": "B",
          "text": "在普通硬中断 `handler` 内部先调用 `local_irq_disable()` 关闭本地中断防止重入，再调用 `msleep(10)` 延迟等待 I2C 控制器完成采样数据搬运后退出"
        },
        {
          "key": "C",
          "text": "用 `devm_request_threaded_irq()`：顶半部返 `IRQ_WAKE_THREAD`（或 `NULL`），在 `thread_fn` 内核线程调用 `i2c_transfer()`"
        },
        {
          "key": "D",
          "text": "Linux 驱动模型不支持将挂接在慢速 I2C 总线上的外部传感器 `INT` 引脚接入内核中断框架，只能由用户态程序通过定时器或 `while(1)` 循环轮询读取数据"
        }
      ],
      "answer": "C",
      "explanation": "这是写 Linux 触摸屏、IMU、环境光/接近传感器驱动（如你的求职方向：传感器应用/驱动工程师！）最常用、最加分的一招！因为 I2C/SPI 控制器传输本身要靠睡眠等传输完成中断，**绝不能在硬中断上下文直接调 `i2c_transfer()`**（A、B 立刻 `scheduling while atomic` 崩盘！）。用 **`devm_request_threaded_irq(..., NULL, sensor_irq_thread, IRQF_TRIGGER_FALLING | IRQF_ONESHOT, ...)`**：硬中断到来时内核自动屏蔽该线（`IRQF_ONESHOT` 防止电平触发风暴！）并立刻唤醒专属实时内核线程去跑 `sensor_irq_thread()`，在里面爽快地 `mutex_lock` + `i2c_transfer()` 读完清传感器中断，退出自动重开中断线——连手工建 `workqueue` 都省了！"
    },
    {
      "id": "v2-lnx-gdb-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "GDB",
        "Core Dump",
        "段错误",
        "调试"
      ],
      "question": "在 Linux 上运行一个 C 程序，偶发出现 `Segmentation fault (core dumped)` 崩溃退出。为了能事后用 GDB 精准还原崩溃那一瞬间的完整函数调用栈和局部变量值，编译和运行环境必须满足什么前提？如何定位？",
      "options": [
        {
          "key": "A",
          "text": "Core Dump 文件仅保存进程退出时的全局静态变量与只读常量段快照，并不包含触发段错误那一瞬间的函数调用栈帧、局部变量及 CPU 寄存器上下文信息"
        },
        {
          "key": "B",
          "text": "GDB 属于实时动态跟踪工具，只能在程序崩溃前通过提前打断点并单步执行来捕获异常；一旦进程发生段错误退出，就无法再对崩溃现场做任何事后栈回溯"
        },
        {
          "key": "C",
          "text": "编译加 `-g` 留调试符号，运行前 `ulimit -c unlimited` 开转储；崩溃后执行 `gdb ./app core` 敲 `bt` 直击肇事行"
        },
        {
          "key": "D",
          "text": "编译时须加 `-s` 剥离冗余符号表并将 `ulimit -c 0` 设为零以关闭内存限制，否则 GDB 无法将二进制指令地址正确还原为对应的 C 源码文件名与行号"
        }
      ],
      "answer": "C",
      "explanation": "嵌入式 Linux 现场查偶发崩溃的必杀技——**Core Dump 验尸法**（好比你在 STM32 上用 pyOCD 抓 HardFault 异常栈帧！）：开发板放开 `ulimit -c unlimited` 并把 `/proc/sys/kernel/core_pattern` 指到可写目录（如 `/tmp/core.%e.%p`），哪怕半夜 3 点偶发段错误，内核把案发瞬间的全部内存、栈帧和寄存器完整冻存进 `core` 文件！白天把 `core` 拷回 PC，配合带 `-g` 未 strip 的原版 ELF 用交叉 GDB（`arm-linux-gnueabihf-gdb ./app core`）敲一句 `bt` 和 `info registers`，一秒抓出空指针/越界真凶！"
    },
    {
      "id": "v2-lnx-gdb-2",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "GDB",
        "条件断点",
        "watchpoint",
        "多进程调试"
      ],
      "question": "200 页 PDF《操作系统篇》第 31 题：在 GDB 调试循环 10 万次的数组处理代码（只在 `i == 9527` 时异常），以及排查一个全局变量 `g_state` 莫名被谁改写、或者调试 `fork()` 后的子进程时，对应的三条精准 GDB 指令依次是？",
      "options": [
        {
          "key": "A",
          "text": "命中普通断点后连按 9527 次 `c` 跳过循环、用 `run g_state` 重启观察、且因进程地址隔离 GDB 无法直接跟踪 `fork()` 子进程"
        },
        {
          "key": "B",
          "text": "批量单步跳过命令 `step 9527`、变量改写追踪命令 `list g_state`、脱离父进程转调子进程 `detach parent`"
        },
        {
          "key": "C",
          "text": "按循环索引定位命令 `delete 9527`、全局内存改写监控 `print g_state`、强制切入子进程上下文 `kill child`"
        },
        {
          "key": "D",
          "text": "条件断点 `b file.c:42 if i==9527`、观察点 `watch g_state`、跟踪子进程 `set follow-fork-mode child`"
        }
      ],
      "answer": "D",
      "explanation": "这三招用顺手了调试效率直接翻 10 倍：① **条件断点 `b line if cond`** 瞬间跳过前 9526 次正常循环；② **硬件观察点 `watch g_state`** 是抓“幽灵内存踩踏”的神器——不管全工程哪一行野指针偷偷改了 `g_state` 所在地址的值，CPU 硬件调试单元当场啪一下停住并把凶手行号糊你脸上（Keil/pyOCD 里也同样支持硬件 Data Watchpoint！）；③ **`set follow-fork-mode child`**（及 `set detach-on-fork off`）专门用于跟踪多进程程序里的子进程！"
    },
    {
      "id": "v2-lnx-mk-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "交叉编译",
        "工具链",
        "ARM",
        "WSL2"
      ],
      "question": "你在 x86_64 架构的 Windows/WSL2 电脑上为 ARM 架构的嵌入式 Linux 开发板编译程序时，必须使用 **`arm-linux-gnueabihf-gcc`** 而不是宿主机自带的 `gcc`。命令名中的 `arm`、`linux`、`gnueabihf` 分别代表什么含义？",
      "options": [
        {
          "key": "A",
          "text": "表示该工具链采用跨架构通用中间码封装，编译生成的可执行文件既能直接在 x86_64 宿主机运行调试，也能免重编拷贝到 32 位 ARM 开发板原生执行"
        },
        {
          "key": "B",
          "text": "目标平台为 ARM Linux，其中 `hf` 代表半精度软浮点兼容模式（Half-Float），编译器会禁用硬件 FPU 指令而全部改用软件库函数模拟浮点运算"
        },
        {
          "key": "C",
          "text": "目标为 32 位 ARM、Linux 系统、GNU EABI 硬件浮点（Hard-Float）约定；产物仅能在目标 ARM 板运行，不可在 x86 宿主机运行"
        },
        {
          "key": "D",
          "text": "表示该编译器本身必须运行在 ARM Linux 开发板上进行本地编译，并启用硬件加速选项生成可在 Windows 或 x86 Linux 宿主机直接运行的二进制文件"
        }
      ],
      "answer": "C",
      "explanation": "把交叉编译三元组 **`<arch>-<os>-<abi>`** 看懂就再也不怕挑错工具链：你在算力强大的 x86 电脑（Host 宿主机）上编译出能在 ARM 开发板（Target 目标机）执行的机器码，就是交叉编译！`gnueabi`（软浮点传参）和 `gnueabihf`（**hf = Hard-Float**，直接用硬件浮点寄存器 `s0~s15` 传浮点参数，性能快得多）**ABI 不兼容**，你的应用程序和开发板根文件系统里的 `libc.so` 必须选同一套 ABI，否则拷到板子上运行直接报 `No such file or directory`（其实是找不到匹配的动态链接器 `ld-linux-armhf.so.3`！）！"
    },
    {
      "id": "v2-lnx-mk-2",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "Makefile",
        "增量编译",
        "自动变量",
        "伪目标"
      ],
      "question": "在 Linux C 工程和内核驱动构建中广泛使用 **Makefile**。关于经典规则写法及 `.PHONY` 伪目标，下列解析完全正确的是？\n```makefile\n%.o: %.c\n\t$(CC) -c $< -o $@\n.PHONY: clean\nclean:\n\trm -f *.o app\n```",
      "options": [
        {
          "key": "A",
          "text": "`$@` 表首个依赖（`xxx.c`），`$<` 表当前目标（`xxx.o`）；规则下方命令行前必须用 4 个空格缩进，使用 Tab 字符会导致解析器报语法分隔符错误"
        },
        {
          "key": "B",
          "text": "`.PHONY: clean` 用于告诉 `make` 把 `clean` 注册为默认首个构建目标，执行普通 `make` 时会先自动清空当前目录下全部 `.c` 源码与中间目标文件"
        },
        {
          "key": "C",
          "text": "`$@` 是当前目标（`xxx.o`），`$<` 是首个依赖（`xxx.c`）；Make 按时间戳增量编译；`.PHONY: clean` 防同名文件 `clean` 令清理规则失效"
        },
        {
          "key": "D",
          "text": "`$@` 与 `$<` 仅用于打印编译日志，Makefile 每次执行 `make` 都会忽略文件修改时间戳，将工程里所有 `.c` 源文件从头全量重编以确保产物一致"
        }
      ],
      "answer": "C",
      "explanation": "Makefile 核心语法四句口诀记死：\n- **`$@`** = 目标（Target）、**`$<`** = 第一个依赖、**`$^`** = 所有依赖；\n- 命令行前**必须是一个真实 Tab 字符**（敲空格必报 `missing separator`，A 错）；\n- 增量构建核心靠比对目标与依赖的修改时间戳（依赖比目标新才重编）；\n- **`.PHONY`** 声明伪目标（`all`、`clean`、`install`），告诉 `make` 这不是真实磁盘文件名，哪怕目录里真有个叫 `clean` 的文件也照样执行清理！"
    },
    {
      "id": "v2-lnx-ioct-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "ioctl",
        "sysfs",
        "驱动接口",
        "用户态交互"
      ],
      "question": "在 Linux 驱动开发中，除了标准的 `read()`/`write()` 数据流读写，常需向用户态暴露“设置采样率、触发校准、开关背光”等控制或属性配置接口。对比 **`ioctl`** 与 **`sysfs` 属性文件** 的典型分工，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`ioctl` 的命令码由驱动私有解析，开发时直接从 `1, 2, 3` 顺序编号即可，绝不会与 Linux VFS 虚拟文件系统层内置的通用保留控制命令码产生冲突"
        },
        {
          "key": "B",
          "text": "`sysfs` 遵循“一文件一文本值”，便于 `cat`/`echo` 调简单参数；`ioctl` 以命令码传二进制结构体，适合高频或复杂多参数原子控制"
        },
        {
          "key": "C",
          "text": "在 `sysfs` 目录执行 `echo 1 > brightness` 会自动把配置值持久化写入根文件系统磁盘配置文件，设备完全断电重启后驱动仍会自动沿用上次亮度值"
        },
        {
          "key": "D",
          "text": "`sysfs` 支持在单个属性文件中高速吞吐数十 MB 的连续二进制图像帧数据，而 `ioctl` 受系统调用参数限制，每次仅能向驱动传递单个 ASCII 控制字符"
        }
      ],
      "answer": "B",
      "explanation": "顺便记住一个 `ioctl` 的重要细节（A 错）：Linux 内核规范要求用 **`_IO` / `_IOR` / `_IOW` / `_IOWR`** 宏来构造 `ioctl` 命令码（把魔数、序号、读写方向和参数结构体大小编码进 32 位整数），避免和系统通用命令号撞车！而 `sysfs` 则是内核 `kobject` 导出到内存的虚拟接口（掉电不存硬盘，C 错），特别适合调 LED、背光、GPIO、温度传感器读数——拿 Shell 敲一行 `cat /sys/class/hwmon/hwmon0/temp1_input` 就能立刻看到温度，调试极爽！"
    },
    {
      "id": "v2-lnx-prnk-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "printk",
        "dmesg",
        "日志级别",
        "内核调试"
      ],
      "question": "在 Linux 驱动里用 `printk(KERN_INFO \"aht20 probed\\n\");`（或 `dev_info()`）打日志，却发现串口控制台屏幕上什么都没印出来，但敲 `dmesg` 命令又能清楚看到那一行日志！最直接的原因是？",
      "options": [
        {
          "key": "A",
          "text": "日志已进内核环形缓冲区（故 `dmesg` 可见），因 `KERN_INFO`(6) ≥ `console_loglevel` 未刷屏；可用 `dmesg -n 8` 调高输出级别"
        },
        {
          "key": "B",
          "text": "`KERN_INFO` 与 `KERN_DEBUG` 级别的日志在内核发布版编译阶段会被预处理器自动裁剪，仅保留在调试符号段中供 `dmesg` 工具离线还原，不会发往串口"
        },
        {
          "key": "C",
          "text": "内核日志级别按数值越大越紧急的规则排序，`KERN_DEBUG`(7) 优先级高于 `KERN_EMERG`(0)，因为 `KERN_INFO`(6) 数值偏低所以默认不会输出到串口屏"
        },
        {
          "key": "D",
          "text": "`printk` 输出受限于内核中断安全机制，默认只能异步转存到 `/var/log` 下的文本日志文件，硬件上无法直接经由低速串口控制台实时打印普通级别日志"
        }
      ],
      "answer": "A",
      "explanation": "记住 `printk` 的 8 个日志级别（`0 = KERN_EMERG` 最紧急 → `7 = KERN_DEBUG` 最低，**数字越小越紧急**，类似 NVIC 优先级！）。只有当日志级别数值 **严格小于** `/proc/sys/kernel/printk` 的第一个数字（`console_loglevel`）时，才会实时打印到串口屏幕上；但无论屏幕打不打，它都进内核环形日志缓冲区，随时敲 **`dmesg`** 都能查！调试驱动看不到 `pr_info`/`dev_dbg` 时，别慌着怀疑驱动没跑，先敲 `dmesg | tail` 一眼确认！"
    },
    {
      "id": "v2-lnx-vfs-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "proc",
        "sysfs",
        "dev",
        "虚拟文件系统"
      ],
      "question": "在 Linux 根目录下，`/proc`、`/sys`、`/dev` 这三个极具特色的特殊目录各自的核心职责对应完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`/proc` 专门存放用户态二进制程序与动态库依赖索引；`/sys` 存放开机自启服务脚本与桌面资源；`/dev` 专门用于存放开发板上的 C 语言驱动工程源码目录"
        },
        {
          "key": "B",
          "text": "`/dev` 下的字符设备节点本质上是普通可执行二进制文件，必须先由用户借助 `vim` 或固件烧录工具写入硬件寄存器机器码，内核才能通过它驱动外设"
        },
        {
          "key": "C",
          "text": "`/proc` 暴露内核运行态与进程信息；`/sys` 导出设备、总线与驱动拓扑及属性；`/dev` 存放供应用 `open/read/write` 访问的设备节点"
        },
        {
          "key": "D",
          "text": "`/proc`、`/sys`、`/dev` 下的文件全部真实存储在板载 eMMC 根分区中，会长期占用可观的永久 Flash 存储空间，系统断电重启后其中的运行统计节点仍保持不变"
        }
      ],
      "answer": "C",
      "explanation": "这三个目录全都是内核维护在内存里的**伪/虚拟文件系统**（不占磁盘，断电即空，D 错），是嵌入式 Linux 排查系统的三扇透明窗户：看系统中断触发次数敲 `cat /proc/interrupts`、看进程内存映射敲 `cat /proc/<pid>/maps`、看设备树真身进 `/proc/device-tree`、调背光/GPIO/查总线上挂的设备进 `/sys/class` 和 `/sys/bus`、打开串口/传感器/显存进 `/dev/ttyS0`、`/dev/i2c-1`、`/dev/fb0`！"
    },
    {
      "id": "v2-lnx-udev-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "udev",
        "mdev",
        "热插拔",
        "设备节点"
      ],
      "question": "当你在运行嵌入式 Linux 的板子上插上一个 USB 转串口线（CH340/CP2102）或 `insmod` 加载完一个调用了 `device_create()` 的驱动后，`/dev/ttyUSB0` 设备节点是如何**自动**冒出来而无需人工敲 `mknod` 命令的？",
      "options": [
        {
          "key": "A",
          "text": "CH340/CP2102 等 USB 转串口芯片内部集成了一段标准 Linux 虚拟文件系统微固件，插入接口后由芯片自身直接向开发板 `/dev` 分区写入对应的字符设备节点"
        },
        {
          "key": "B",
          "text": "内核在 `/sys` 建设备并发 `uevent` 热插拔事件，由用户态 `udev`（或 BusyBox `mdev`）监听事件、读设备号并在 `/dev` 自动建节点"
        },
        {
          "key": "C",
          "text": "Linux 内核在构建根文件系统阶段就会预先在磁盘 `/dev` 目录下静态生成全部可能用到的 `ttyUSB*` 等数万个设备节点文件，插入硬件时仅修改其访问时间戳"
        },
        {
          "key": "D",
          "text": "Linux 字符设备节点表在内核启动挂载根文件系统时即被锁定为只读，热插拔新 USB 设备后必须重新执行 U-Boot 引导或重启系统才能把新设备注册进 `/dev`"
        }
      ],
      "answer": "B",
      "explanation": "记住 **`内核发 uevent → 用户态 udev/mdev 建节点`** 这条优雅的分工链：内核坚持“只提供机制（发事件+挂 `/sys`），不决定策略（节点叫啥名、权限给 666 还是 660、软链成 `/dev/gps_uart` 固定别名防多串口插拔序号漂移！）”，策略全交给用户态的 `udev` 规则（嵌入式小系统里用 BusyBox 自带的轻量 `mdev`）灵活定制！"
    },
    {
      "id": "v2-lnx-kstk-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "内核栈",
        "栈溢出",
        "驱动规范",
        "动态分配"
      ],
      "question": "在 Linux 用户态程序里，线程默认栈有 `8 MB`，你在函数里随手写一个 `uint8_t buf[65536];` 局部数组毫无压力；但如果你在 **Linux 内核驱动函数** 里写一个 `uint8_t buf[8192];` 局部数组，编译器会弹大告警且运行极易直接让整机 Kernel Panic 死机！根本原因是？",
      "options": [
        {
          "key": "A",
          "text": "因为内核头文件对标准 C99 `uint8_t` 类型的对齐属性做了特殊限制，驱动函数栈上不支持定义字节数组，若改为 `int` 或 `long` 类型局部数组即可安全分配"
        },
        {
          "key": "B",
          "text": "内核栈默认同样支持缺页自动扩至 8MB，之所以报错是因为未加 `const` 修饰；只要给该局部数组加上 `const`，编译器就会将其安全映射至用户态栈空间避免溢出"
        },
        {
          "key": "C",
          "text": "Linux 内核态为了节省内存开销彻底移除了函数调用栈机制，驱动程序函数体内禁止定义任何局部数组变量，所有临时数据都必须声明为文件级 `static` 全局变量"
        },
        {
          "key": "D",
          "text": "内核栈固定极小且不可动态扩展（32 位 ARM 常为 8KB、64 位常为 16KB），大局部数组易踩穿内核栈导致崩溃；驱动大缓冲须用 `kmalloc` 等堆分配"
        }
      ],
      "answer": "D",
      "explanation": "把你在 STM32 FreeRTOS 里严防 512 words 任务栈溢出的肌肉记忆原封不动带进 Linux 内核！用户态栈不够用时 MMU 缺页还能自动往下扩到 8MB，但**内核栈永远固定只有 8KB / 16KB 且绝不自动扩展**（并且内核栈底还住着极其要命的线程控制信息！）。所以 Linux 驱动铁律：**函数内局部栈变量总和一般严控在几百字节以内（内核编译选项 `-Wframe-larger-than=1024` 专门抓你！），超过几百字节的缓冲区一律走 `kmalloc`/`devm_kzalloc` 或放进设备私有结构体！**"
    },
    {
      "id": "v2-lnx-cfo-1",
      "category": "Linux应用与驱动入门",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "private_data",
        "container_of",
        "多实例驱动",
        "面向对象"
      ],
      "question": "一块嵌入式 Linux 主板上同时挂载了 2 颗同型号传感器，共用同一份驱动代码 `sensor_drv.c`。为了避免两颗设备互相踩踏全局静态变量，Linux 驱动标准面向对象写法是在 `.open(struct inode *inode, struct file *filp)` 里通过 `container_of(inode->i_cdev, struct sensor_dev, cdev)` 找到对应设备实例并存入 **`filp->private_data`**。这样做的好处是？",
      "options": [
        {
          "key": "A",
          "text": "将设备结构体地址存入 `filp->private_data` 会触发内核内存加密保护机制，隐藏驱动内部关键数据结构与寄存器地址，防止用户态进程经 `/dev` 窥探驱动源码"
        },
        {
          "key": "B",
          "text": "每个实例独占私有结构体（含各自 I2C client、缓冲与锁），后续 `.read/.write/.ioctl` 直接取 `filp->private_data`，实现一驱多设备零冲突"
        },
        {
          "key": "C",
          "text": "两个同类传感器共用同一 `filp->private_data` 指针后，内核 I2C 核心层会自动将两颗物理芯片合并映射到同一个总线地址，从而实现单次读写同时采集双路数据"
        },
        {
          "key": "D",
          "text": "`filp->private_data` 本质上是供用户态应用经 `ioctl` 传入的自定义上下文槽位，Linux 内核规范不建议在驱动 `.open()` 中覆盖该指针以免丢失用户态配置"
        }
      ],
      "answer": "B",
      "explanation": "完美串联模块 1 的 **`container_of` 宏** 与面向对象驱动设计！新手写驱动总爱把 `i2c_client`、缓冲数组、锁全写成文件级全局变量——板子上只有 1 颗传感器时跑得欢，一挂第 2 颗瞬间彻底串台！用 **`container_of` + `filp->private_data`**（好比 C++ 里的 `this` 指针！）：`probe()` 每匹配到一颗新设备就 `devm_kzalloc` 一份独立的 `struct sensor_dev`（内嵌 `struct cdev`），`.open()` 用 `container_of` 反推出具体是哪一颗，顺手塞进 `filp->private_data`；之后 `.read/.write/.ioctl/.release` 直接 `struct sensor_dev *dev = filp->private_data;` 精准操控各自实例，支持挂载 100 颗同型传感器都游刃有余！"
    },
    {
      "id": "v2-net-tcp3-1",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "TCP",
        "三次握手",
        "序列号",
        "连接建立"
      ],
      "question": "为什么 TCP 建立连接必须采用 **三次握手（SYN → SYN+ACK → ACK）**，而不能精简成两次握手？",
      "options": [
        {
          "key": "A",
          "text": "因为客户端无法确认第二次握手报文完整性，必须靠第三次握手顺带重发一遍首包载荷来校验"
        },
        {
          "key": "B",
          "text": "因为 TCP 头部每次只能单向携带一方的序号与端口信息，必须交互三次才能拼完整四元组参数"
        },
        {
          "key": "C",
          "text": "确认双方收发能力与初始序号 `ISN`，并防止滞留的旧失效 `SYN` 突然到达导致服务端误建死连接"
        },
        {
          "key": "D",
          "text": "两次握手本身也能拦截历史滞留 `SYN` 建出幽灵连接，三次握手只是为兼容早期高抖动拨号链路"
        }
      ],
      "answer": "C",
      "explanation": "把“防止历史旧连接初始化”这个决定性场景讲透，面试直接拿满分：假设客户端发的第一个 `SYN(seq=100)` 在路由器里堵了 30 秒，客户端超时重发了新 `SYN(seq=200)` 建连、传完数据、都关掉连接了；此时那个滞留的旧 `SYN(100)` 突然冒出来到达服务端！如果是**两次握手**，服务端收到旧 `SYN(100)` 当场就进入 `ESTABLISHED` 分配内存傻等数据，但客户端根本不认它，服务端资源永久空耗！有了**第三次握手**，服务端回 `SYN+ACK(ack=101)` 后，客户端一看序号对不上，直接回个 **`RST`** 干净终止，服务端绝不白占资源！"
    },
    {
      "id": "v2-net-tcp3-2",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "TCP",
        "四次挥手",
        "全双工",
        "FIN"
      ],
      "question": "对比建连只需要三次握手，为什么 TCP 断开连接通常需要 **四次挥手**（主动方 FIN → 被动方 ACK → 被动方 FIN → 主动方 ACK），而不是三次？",
      "options": [
        {
          "key": "A",
          "text": "TCP 为全双工：主动方 `FIN` 仅关己方发送，被动方先回 `ACK`，待余量数据发完再发己方 `FIN`"
        },
        {
          "key": "B",
          "text": "因为被动方收到首个 `FIN` 后会立刻丢弃发送缓冲区中未发完的数据，并需额外交互通知上层重传"
        },
        {
          "key": "C",
          "text": "因为 TCP 协议头规范强制禁止在同一报文段中同时置位 `FIN` 和 `ACK`，必须拆成两个独立报文发送"
        },
        {
          "key": "D",
          "text": "因为主动方发出 `FIN` 后需经中间路由器逐跳确认拆链，双向路径各多一次路由应答导致四次挥手"
        }
      ],
      "answer": "A",
      "explanation": "把“全双工双向独立关闭”抓住就通透了：客户端说“我这边话讲完了（FIN）”，服务端内核立刻先回一句“收到，我知道你不讲了（ACK）”，但此时服务端应用程序手里可能还有半截天气 JSON 响应没发完！等服务端把剩下数据全部发完、应用层调 `close()` 时，才发自己的“我这边也讲完了（FIN）”，客户端回最后一个 ACK！注意如果被动方刚好也没有数据要发且开启延迟确认（Delayed ACK），第 2、3 次挥手在抓包时确实可能合并成一个 `FIN+ACK` 变成“三次挥手”（C 错）。"
    },
    {
      "id": "v2-net-tcp3-3",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "TCP",
        "握手丢包",
        "重传",
        "状态机"
      ],
      "question": "在 TCP 三次握手过程中，如果客户端发出的**第三次握手 `ACK` 报文**在半路上丢包了（此时客户端已进入 `ESTABLISHED`，服务端仍停在 `SYN_RCVD`），后续双方最典型的恢复行为是？",
      "options": [
        {
          "key": "A",
          "text": "服务端因收不到第三次 `ACK` 且 `SYN_RCVD` 状态无超时上限，会永久占用半连接槽位直至系统重启"
        },
        {
          "key": "B",
          "text": "因为第三次握手的纯 `ACK` 报文带有独立超时重传定时器，客户端收不到回执会在 10ms 后主动无限重发"
        },
        {
          "key": "C",
          "text": "服务端超时重传 `SYN+ACK` 促客户端补发 `ACK`；若客户端先发数据包（带 `ACK` 位）也能直接建连"
        },
        {
          "key": "D",
          "text": "客户端会立刻收到网卡底层丢包告警，并在重连失败后自动将该 TCP 连接无缝降级为 UDP 报文通信"
        }
      ],
      "answer": "C",
      "explanation": "记住 TCP 一条极精妙的底线规则：**纯 ACK 报文不消耗序号，也不会被单独超时重传（B 错）！** 所以第三次握手 ACK 丢了，客户端压根不知道它丢了（它自己已经高高兴兴进了 `ESTABLISHED`）；补救靠两条腿：① 服务端那边收不到 ACK，`SYN+ACK` 的重传定时器响了会重新发一遍 `SYN+ACK`（按指数退避最多重传 `tcp_synack_retries` 次，超时就彻底释放不会永久卡死，A 错），客户端收到重传的 `SYN+ACK` 立刻补发 ACK；② 如果客户端先发了 HTTP `GET` 请求包，TCP 数据包头里本身就顺带捎着最新的 `ACK` 号，服务端收到顺手就完成建连！"
    },
    {
      "id": "v2-net-tw-1",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "TCP",
        "TIME_WAIT",
        "2MSL",
        "四次挥手"
      ],
      "question": "四次挥手中，**主动关闭连接的一方**在发出最后一个 `ACK` 后不会立刻彻底释放端口，而是进入 **`TIME_WAIT`** 状态等待 **`2MSL`**（两倍报文最大生存时间，Linux 常为 60 秒）。等待 `2MSL` 的两大核心目的是？",
      "options": [
        {
          "key": "A",
          "text": "一是预留 60 秒让客户端把应用层尚未刷新进内核的残余数据发完；二是让底层网卡缓冲区完成异步刷写"
        },
        {
          "key": "B",
          "text": "`TIME_WAIT` 实际只出现在被动关闭的一方，主动关闭方在发出最后一个 `ACK` 后会立刻释放端口进入 `CLOSED`"
        },
        {
          "key": "C",
          "text": "是为了限制客户端短时间内的并发连接速率，强制主动断连方在一分钟内无法向同网段发起任何新请求"
        },
        {
          "key": "D",
          "text": "一是最后 `ACK` 丢失时能收到对端重传 `FIN` 并补发 `ACK`；二是让旧连接滞留报文消亡，防串扰同四元组新连接"
        }
      ],
      "answer": "D",
      "explanation": "200 页 PDF《网络编程篇》第 20 题必背原题！**哪一方主动先发 FIN 调 `close()`，哪一方就会进入 `TIME_WAIT`**（哪怕服务端主动踢掉客户端，也是服务端进 `TIME_WAIT`！B 错）。想通为什么刚好是 **2 倍 MSL**：去程（发出去的最后 ACK 最多活 1 MSL）+ 回程（对端超时重传的 FIN 最多活 1 MSL）= **2 MSL**，既保证可靠兜底最后一个 ACK，又保证旧连接的幽灵数据包彻底从全网消失，绝不串进马上复用相同 `(源IP, 源端口, 目的IP, 目的端口)` 的新连接里！"
    },
    {
      "id": "v2-net-tw-2",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "TCP",
        "CLOSE_WAIT",
        "文件描述符泄漏",
        "排错"
      ],
      "question": "在嵌入式 Linux 网关服务器上用 `netstat -antp`（或 `ss -ant`）排查连接故障，发现后台进程挂着成百上千条状态为 **`CLOSE_WAIT`** 的 TCP 连接且越来越多，最终报错 `Too many open files` 拒绝新连接。最根本的根因几乎一定是？",
      "options": [
        {
          "key": "A",
          "text": "本端开启了 `2MSL` 等待机制导致高频短连接正常退出时大量堆积，调小内核 `2MSL` 参数即可彻底消除"
        },
        {
          "key": "B",
          "text": "对端已发 `FIN` 断连，但本端代码漏调 `close(fd)`（如 `read` 返回 `0` 未释放）致 fd 耗尽"
        },
        {
          "key": "C",
          "text": "中间路由器防火墙拦截了本端发出的最后一个 `ACK` 导致状态停滞，与本端应用程序是否释放 fd 毫无关系"
        },
        {
          "key": "D",
          "text": "对端服务器异常崩溃前未能发出 `FIN` 报文，导致本端内核协议栈状态机长期卡死在 `CLOSE_WAIT` 无法自行退出"
        }
      ],
      "answer": "B",
      "explanation": "线上排查口诀价值千金：**大量 `TIME_WAIT` 看短连接频率与端口复用，大量 `CLOSE_WAIT` 百分百查自家代码忘调 `close(fd)`！** 回顾四次挥手：被动方收到对端 FIN 并由内核自动回 ACK 后进入 `CLOSE_WAIT`，接下来内核就一直干等着**你的应用程序代码调用 `close(fd)`** 来发第 3 次挥手 FIN！如果代码在 `read() == 0` 或异常分支里漏调了 `close(fd)`，这些半死连接就永远赖在 `CLOSE_WAIT` 里，活活把进程 `ulimit -n`（默认 1024 个 fd）全占光！"
    },
    {
      "id": "v2-net-tw-3",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "TCP",
        "TIME_WAIT",
        "短连接",
        "端口耗尽"
      ],
      "question": "一台嵌入式客户端设备每秒向云端服务器新建并主动关闭几百个 HTTP 短连接，跑了一会儿发现 `connect()` 报错 `EADDRNOTAVAIL`（无可用本地临时端口），同时 `ss -s` 看到几万个 `TIME_WAIT`。最治本的架构优化方案是？",
      "options": [
        {
          "key": "A",
          "text": "启用 HTTP Keep-Alive 长连接复用（或连接池）减少频繁建拆连，并按需调优临时端口与 `tcp_tw_reuse`"
        },
        {
          "key": "B",
          "text": "在每次调用 `connect()` 前通过系统调用动态修改开发板网卡的源 MAC 地址，以避开旧四元组的端口冲突"
        },
        {
          "key": "C",
          "text": "在每次关闭连接后调用 `malloc()` 触发内存池回收并调大进程堆上限，即可迫使内核提前释放 `TIME_WAIT` 端口"
        },
        {
          "key": "D",
          "text": "将云端服务监听端口从 `80` 扩展到 `8080` 等多端口，即可使单个客户端可用临时端口数突破 `65535` 上限"
        }
      ],
      "answer": "A",
      "explanation": "每条客户端主动断开的 TCP 连接在 `TIME_WAIT` 期间会霸占本地一个临时端口（Linux 默认范围 `32768~60999` 仅约 28000 个）长达 60 秒！高频短连接每秒几百次建拆，几十秒就能把可用端口全榨干！治本王道永远是**改用 HTTP Keep-Alive 长连接复用**（你在天气时钟连 ESP32 如果高频请求云接口，复用 TCP 长连接还能省掉每次 3 次握手 + TLS 握手的巨大延迟和流量！），辅助配合 Linux 内核参数调优。"
    },
    {
      "id": "v2-net-rel-1",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "TCP",
        "可靠传输",
        "序列号",
        "重传"
      ],
      "question": "200 页 PDF《网络编程篇》第 5 题：TCP 是如何在不可靠的 IP 网络上向应用层提供**可靠、有序、无重复**字节流服务的？以下哪项组合完整涵盖了 TCP 核心可靠性机制？",
      "options": [
        {
          "key": "A",
          "text": "通过对每个报文段附加 3 份完全相同的物理副本广播发送，由接收端协议栈按多数投票还原内容"
        },
        {
          "key": "B",
          "text": "依赖底层以太网光纤和硬件链路 100% 物理不丢包，TCP 协议头本身无需维护序号与重传机制"
        },
        {
          "key": "C",
          "text": "采用严格停等机制，每发送 1 字节就阻塞等待对端回复 1 个 `ACK`，绝不允许流水线并发发送多包"
        },
        {
          "key": "D",
          "text": "字节流编号与确认应答（`Seq/ACK`）、校验和检错、超时与快速重传、滑动窗口流控及拥塞控制"
        }
      ],
      "answer": "D",
      "explanation": "把 TCP 可靠传输五件套串联起来记：① **校验和**抓比特翻转；② **序列号 + 累积 ACK** 保证按序重组、去重、发现丢包；③ **超时重传（动态算 RTT/RTO）+ 3 次冗余 ACK 快速重传**补救丢包；④ **滑动窗口**允许在途并行飞多个数据包（流水线提速，打破 C 项停等低效！）同时按接收方剩余缓冲做流控；⑤ **拥塞控制**防把中间路由器撑爆！"
    },
    {
      "id": "v2-net-rel-2",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "TCP",
        "滑动窗口",
        "流量控制",
        "拥塞控制"
      ],
      "question": "面试官常对比追问 TCP 的 **流量控制（Flow Control）** 与 **拥塞控制（Congestion Control）**。关于二者的控制对象与发送窗口取值的关系，完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "流量控制与拥塞控制本质上是同一机制的两种命名，实际发送窗口永远仅由发送方本地发送缓冲区大小单方面决定"
        },
        {
          "key": "B",
          "text": "实际发送窗口取 `max(rwnd, cwnd)`，只要发送端探测到网络链路未拥堵，就可以忽略接收端窗口已满持续高速发送"
        },
        {
          "key": "C",
          "text": "流控针对接收端能力（`rwnd`），拥塞控制针对网络链路（`cwnd`），发送窗口取 `min(rwnd, cwnd)`"
        },
        {
          "key": "D",
          "text": "拥塞控制由接收方在 TCP 头部选项字段中直接通告给发送方，而流量控制则依赖发送方自行统计丢包率来盲猜估算"
        }
      ],
      "answer": "C",
      "explanation": "用一句话把两者彻底剥离：**流量控制是“怕把对端主机撑死（点对点，`rwnd`）”**，**拥塞控制是“怕把中间网络路由器堵死（全局链路，`cwnd`）”**！两者必须同时满足，所以发送方真正能放飞的在途字节上限就是 **`min(rwnd, cwnd)`**！另外当接收方缓冲满通告 `rwnd = 0`（零窗口）时，发送方会停发但启动**持续计时器（Persist Timer）**定期发 1 字节零窗口探测包，防止对端后来恢复窗口的通知包在半路丢了导致双方永远死锁！"
    },
    {
      "id": "v2-net-rel-3",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "TCP",
        "慢启动",
        "拥塞避免",
        "快重传"
      ],
      "question": "关于经典 TCP 拥塞控制的四个阶段——**慢启动（Slow Start）、拥塞避免、快重传、快恢复**，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "慢启动 `cwnd` 每 RTT 翻倍至 `ssthresh`，拥塞避免线性 `+1`；收 3 个重复 `ACK` 快重传并减半"
        },
        {
          "key": "B",
          "text": "慢启动之所以叫慢，是因为 `cwnd` 在起步阶段每经过 10 个 RTT 才缓慢线性加 `1`，以防瞬间打爆低速网卡缓存"
        },
        {
          "key": "C",
          "text": "只要发送方收到 3 次重复 `ACK` 确认发生轻度丢包，TCP 必须立即将 `cwnd` 摔回 `1` 个 MSS 并主动断开重建连接"
        },
        {
          "key": "D",
          "text": "进入拥塞避免阶段后 `cwnd` 会按指数级翻倍加速增长，直至彻底塞满沿途路由器队列并触发全局超时丢包为止"
        }
      ],
      "answer": "A",
      "explanation": "别被“慢启动”的名字骗了（B 错）——“慢”指的是**起点低（从 1 或 10 个 MSS 起步而不是一开始就满载狂喷）**，但起步后增长速度极快，每个 RTT **指数翻倍**（1→2→4→8→16）迅速逼近 `ssthresh`；过了 `ssthresh` 才进**拥塞避免**温和线性 `+1` 试探！遇到轻度丢包（收到 3 个重复 ACK，说明后面还有包能到达，网络没完全瘫）走**快重传+快恢复**（`ssthresh = cwnd/2, cwnd = ssthresh` 温柔减半）；只有发生严重**超时重传 RTO**（网络可能彻底堵死），才狠心把 `cwnd` 直接打回 1 重新慢启动！"
    },
    {
      "id": "v2-net-stk-1",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "TCP",
        "粘包拆包",
        "字节流",
        "协议设计"
      ],
      "question": "通过 TCP Socket 连续调用两次 `send(fd, \"TEMP=25\", 7)` 和 `send(fd, \"HUMI=60\", 7)`，接收端只调用了一次 `recv(fd, buf, 64, 0)`，结果一口气读出了 `\"TEMP=25HUMI=60\"`（或者第一次只读出 `\"TEMP\"`、第二次才读出 `\"=25HUMI=60\"`）。根本原因是？",
      "options": [
        {
          "key": "A",
          "text": "只有 UDP 协议才会出现粘包和拆包问题，TCP 协议在传输层严格保证应用层 `send()` 一次就精确对应 `recv()` 一次"
        },
        {
          "key": "B",
          "text": "只要把接收端 `recv()` 的期望读取长度固定改成 7 字节，内核就会严格攒满 7 字节再返回，绝不会出现半包拆包现象"
        },
        {
          "key": "C",
          "text": "TCP 是面向无边界字节流的协议，内核按缓冲、Nagle 算法和 MSS 自由合并或切分报文，不保留每次 `send()` 边界"
        },
        {
          "key": "D",
          "text": "说明网卡硬件驱动或中间路由器发生了帧错位故障，在链路正常的情况下 TCP 绝不会把两次 `send()` 的内容拼在一起"
        }
      ],
      "answer": "C",
      "explanation": "把 TCP 想象成一根自来水管：你在上游分两瓢倒进去的水，流到下游龙头时早就汇成了一股连续水流，没有“第一瓢/第二瓢”的物理分界！反而是 **UDP 是面向报文（Datagram）的**，保留每一次 `sendto` 的消息边界绝不粘包（故 A 错）。即便接收端只 `recv(7)`（B 错），网络分片或延迟下照样可能先只到了 4 个字节就返回了（拆包/半包）！"
    },
    {
      "id": "v2-net-stk-2",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "TCP",
        "粘包拆包",
        "TLV",
        "应用层协议"
      ],
      "question": "在嵌入式设备与云端/上位机的 TCP 通信中，解决粘包与拆包最通用、支持任意二进制数据且解析效率最高的工业标准应用层方案是？",
      "options": [
        {
          "key": "A",
          "text": "在内核参数中彻底关闭 TCP 滑动窗口和 Nagle 算法，同时将链路层以太网 MTU 强行改小为 1 字节实现逐字节定界"
        },
        {
          "key": "B",
          "text": "在发送端每次调用 `send()` 后强制 `sleep(1)` 休眠等待 1 秒再发下一帧，依靠时间间隔即可在公网 100% 消除粘包与拆包"
        },
        {
          "key": "C",
          "text": "消息头带长度字段（Length-Prefixed/TLV，如 `[魔数][类型][长度][负载][CRC]`）：先读头取 `len` 再循环读满负载"
        },
        {
          "key": "D",
          "text": "在接收端直接用 `strlen()` 计算每次 `recv()` 返回的字节数，统一以二进制 `0x00` 作为帧尾定界符来切分任意二进制协议包"
        }
      ],
      "answer": "C",
      "explanation": "解决 TCP 粘包/拆包经典三板斧：① **定长包**（固定每包 64B，简单但浪费带宽）；② **特殊分隔符**（如 HTTP 头部用 `\\r\\n\\r\\n`、AT 指令用 `\\r\\n`，适合纯文本协议）；③ **长度前缀 / TLV 协议**（如 HTTP `Content-Length`、Protobuf、MQTT、以及你的 Bootloader 帧协议！通吃任意二进制数据、零转义开销、解析速度极快！）。切记 B 项“靠 `sleep` 解决粘包”是公认的业余写法，公网抖动一下照样粘成一团！"
    },
    {
      "id": "v2-net-stk-3",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "TCP",
        "recv循环",
        "短读",
        "Socket编程"
      ],
      "question": "在 TCP 阻塞模式下想读取一个已知固定长度为 `100` 字节的固件包头，某新手直接写了：\n```c\nint n = recv(fd, buf, 100, 0);\nparse_header(buf); // 假设一定收满了 100 字节！\n```\n这段代码在公网或弱 Wi-Fi 环境下偶发解析出垃圾数据，最稳妥的封装写法 `recv_exact(fd, buf, 100)` 应该怎么做？",
      "options": [
        {
          "key": "A",
          "text": "把接收缓冲区扩大为 `buf[1000]` 并传入 `recv(fd, buf, 1000, 0)`，内核就会按帧边界恰好一次返回完整的 100 字节包头"
        },
        {
          "key": "B",
          "text": "`while (got < 100)` 循环 `recv(fd, buf+got, 100-got, 0)`，处理 `n == 0` 断连与 `EINTR` 重试"
        },
        {
          "key": "C",
          "text": "在调用 `recv()` 之前先执行 `fflush(stdin)` 并调大 `SO_RCVBUF` 缓冲上限，即可强制协议栈凑足 100 字节后再唤醒进程"
        },
        {
          "key": "D",
          "text": "在阻塞模式下 `recv(fd, buf, 100, 0)` 必等凑满 100 字节才返回，出现垃圾数据只可能是未用 `memset` 初始化 `buf`"
        }
      ],
      "answer": "B",
      "explanation": "踩过无数人的一条 Socket 铁律：**阻塞 `recv(fd, buf, 100, 0)` 只要内核缓冲里到了哪怕 1 个字节就会立刻返回 `1`（Short Read 短读）**，它**绝不保证**凑满 100 字节才返回（除非特殊传入 `MSG_WAITALL`，但仍可能被信号或断连提前打断）！所以生产级网络代码必写 `read_n / write_n` 循环收发封装，把短读、短写、`EINTR` 中断和 `0` 断连全部优雅兜住！"
    },
    {
      "id": "v2-net-ep-1",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "select",
        "poll",
        "epoll",
        "IO多路复用"
      ],
      "question": "200 页 PDF《操作系统篇》第 24 题高频原题：对比 Linux 三种 I/O 多路复用技术 **`select`、`poll`、`epoll`**，在高并发长连接（如同时监听 10,000 个设备连接，但每刻只有几十个活跃）下，`epoll` 性能一骑绝尘的核心底层数据结构与机制是？",
      "options": [
        {
          "key": "A",
          "text": "`select` 和 `poll` 在设计上最多只能同时监听 10 个连接，而 `epoll` 快是因为它为每个注册连接自动创建 1 个独立内核进程"
        },
        {
          "key": "B",
          "text": "`epoll` 每次调用 `epoll_wait()` 时同样需要把 10,000 个 fd 从用户态重拷进内核态遍历，只是改用了更快的哈希数组扫描"
        },
        {
          "key": "C",
          "text": "`epoll` 彻底取消了内核态与用户态上下文切换，所有网络数据包都绕过 Linux 协议栈直接从网卡 DMA 写进用户态数组"
        },
        {
          "key": "D",
          "text": "`select/poll` 每次全量拷贝并 `O(n)` 轮询；`epoll` 以内核红黑树管 fd，靠回调将活跃项挂入就绪链表，返回仅 `O(k)`"
        }
      ],
      "answer": "D",
      "explanation": "把 `select` / `poll` / `epoll` 三代演进背成三句极简对照：\n1. **`select`**：定长位图 `fd_set`（默认上限 **1024**），每次调用重拷全量位图进内核 + 内核 `O(n)` 轮询 + 返回后用户再 `O(n)` 遍历找谁就绪；\n2. **`poll`**：改用动态数组突破 1024 上限，但**每次全量拷贝 + `O(n)` 线性遍历**两大瓶颈仍在；\n3. **`epoll`**：三函数分工——`epoll_create` 建实例、`epoll_ctl` 把关注的 fd 增删进内核**红黑树**（只需注册一次，零重复拷贝！）并挂回调函数、外设数据一到回调自动把该 fd 扔进**就绪链表（rdllist）**，`epoll_wait` 直接拎出就绪链表返回，哪怕挂着 10 万连接只要活跃 5 个就是实打实的 **`O(活跃数)`**！"
    },
    {
      "id": "v2-net-ep-2",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "epoll",
        "LT",
        "ET",
        "非阻塞IO"
      ],
      "question": "关于 `epoll` 的两种事件触发模式——**水平触发（LT, Level-Triggered，默认）** 与 **边缘触发（ET, Edge-Triggered, `EPOLLET`）**，为什么使用 **ET 模式** 时**必须**把 fd 设为 **非阻塞（`O_NONBLOCK`）** 且在事件到来时**循环 `read()` 直到返回 `EAGAIN`**？",
      "options": [
        {
          "key": "A",
          "text": "ET 仅在数据新到达边沿通知一次，须循环读空防残留饿死；若不设非阻塞，最后一次读空时会阻塞卡死整个事件循环"
        },
        {
          "key": "B",
          "text": "ET 模式在缓冲区只要残留 1 字节数据时就会以微秒级高频反复触发事件风暴，必须设为非阻塞来强行降低唤醒频率"
        },
        {
          "key": "C",
          "text": "若使用阻塞 Socket 配合 ET 模式循环读取，当最后一次 `read()` 读空内核接收缓冲时会立即安全返回 `0` 而不发生阻塞"
        },
        {
          "key": "D",
          "text": "LT 水平触发模式在内核中仅支持监听阻塞 TCP Socket，而 ET 边缘触发模式仅用于非阻塞 UDP Socket 不能用于 TCP"
        }
      ],
      "answer": "A",
      "explanation": "把数字电路里的**电平触发（LT）**和**边沿触发（ET）**直接嫁接过来，一秒永记！\n- **LT（水平/电平触发）**：只要接收缓冲里还有没读完的数据，下次 `epoll_wait` 就接着提醒你，容错友好不易漏数据；\n- **ET（边缘触发）**：只在“新数据刚进来那一瞬间”敲你一次门！假设来了 2KB 数据，你只 `read` 了 1KB 就撤了，剩下 1KB 躺在缓冲里，ET **再也不会敲门通知你**（数据饿死！）；所以你必须 `while (1)` 一口气把缓冲榨干！但一旦榨干了还接着调 `read()`，如果是阻塞 fd，这一调就直接把整条单线程 `epoll` 事件循环给睡死在里面了！因此 **ET + `O_NONBLOCK` + 循环读至 `EAGAIN`** 是不可拆散的铁三角！"
    },
    {
      "id": "v2-net-ep-3",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "epoll",
        "嵌入式Linux",
        "事件驱动",
        "多外设"
      ],
      "question": "在一台嵌入式 Linux 智能网关程序里，主线程需要**同时**响应：① 串口 `/dev/ttyS1`（接 STM32 传感器板）、② 网络 TCP Socket（接云端平台）、③ 定时心跳 `timerfd`、④ 退出信号 `signalfd`。最简洁、零轮询耗电的统一架构是？",
      "options": [
        {
          "key": "A",
          "text": "`epoll` 属于网络协议栈专用接口，只能监听 TCP/UDP Socket，无法监听串口 `/dev/ttyS1`、`timerfd` 或字符设备驱动"
        },
        {
          "key": "B",
          "text": "利用 Linux“一切皆 fd”，将串口、Socket、`timerfd` 与 `signalfd` 统一注册到同一个 `epoll` 做单线程事件驱动循环"
        },
        {
          "key": "C",
          "text": "在主循环中每隔 100μs 对 4 个设备依次做非阻塞空转轮询，既能避免阻塞休眠带来的唤醒延迟，又最省 CPU 功耗"
        },
        {
          "key": "D",
          "text": "必须为 4 个设备分别创建 4 个独立进程并用共享内存加自旋锁同步，否则单个进程无法同时等待多种不同类型的外设事件"
        }
      ],
      "answer": "B",
      "explanation": "这就是 Linux“一切皆文件描述符（Everything is an FD）”带给嵌入式开发者的终极爽感！不仅网络 Socket，连串口 `/dev/ttySx`、你自己写的实现了 `.poll` 的传感器字符驱动 `/dev/aht20`、定时器 `timerfd`、跨线程通知 `eventfd`、甚至系统信号 `signalfd` 全都是标准 fd——**统统塞进同一个 `epoll_wait()` 里**！没事件时 CPU 睡得香甜 0% 占用，任何一路一有风吹草动毫秒级精准醒来分发，既省去多线程复杂的锁地狱，又丝滑高效！"
    },
    {
      "id": "v2-net-udp-1",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "TCP",
        "UDP",
        "协议选型",
        "实时传输"
      ],
      "question": "对比 **TCP** 与 **UDP** 两个传输层协议的核心特性及嵌入式实战选型，下列说法完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "TCP 固定头部精简至仅 8 字节以降低封装开销，而 UDP 头部至少 20 字节且原生内置滑动窗口流量控制与拥塞控制"
        },
        {
          "key": "B",
          "text": "UDP 虽然不进行三次握手建立连接，但在 IP 网络上同样能通过内置序号 100% 保证报文按序到达且不丢不重"
        },
        {
          "key": "C",
          "text": "TCP 面向连接、可靠字节流但延迟较高，适 OTA/HTTP；UDP 无连接、8B 头保留边界且支持广播，适音视频/遥测"
        },
        {
          "key": "D",
          "text": "UDP 因为无连接且缺少全局路由状态表，所以只支持点对点单播通信，协议层面不支持局域网广播和组播分发"
        }
      ],
      "answer": "C",
      "explanation": "把真实场景对上号绝不选错：① 给 STM32 下载 375KB OTA 固件或拉天气 JSON：错 1 个字节都不行 → 必选 **TCP**；② 无人机实时图传/语音对讲/局域网开机广播找设备 IP（DHCP、mDNS、SSDP）：迟到 2 秒的旧画面毫无意义且要一对多广播 → 必选 **UDP**（若既想低延迟又想按需可靠，现代协议会在 UDP 之上自建应用层可靠控制，如 **QUIC / HTTP3 / KCP**）！"
    },
    {
      "id": "v2-net-udp-2",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "UDP",
        "MTU",
        "IP分片",
        "报文大小"
      ],
      "question": "使用 UDP 在常规以太网（**MTU = 1500 字节**）上传输高频传感器数据包时，资深网络工程师通常会把单包 UDP 有效负载控制在 **`≤ 1472` 字节**（跨公网甚至建议 `≤ 548` 或 `≤ 1200` 字节）。最核心的工程原因是？",
      "options": [
        {
          "key": "A",
          "text": "因为有效负载超过 1472 字节的 UDP 数据报会被沿途交换机强制拦截，并自动转换为 TCP 三次握手分片重传"
        },
        {
          "key": "B",
          "text": "因为 UDP 协议头部的总长度字段只有 8 比特，协议语法层面限制单次 `sendto()` 最大只能携带 255 字节有效负载"
        },
        {
          "key": "C",
          "text": "`1500 - 20(IP头) - 8(UDP头) = 1472`；超 MTU 会触发 IP 分片，任意 1 片丢失即致整包被接收端丢弃"
        },
        {
          "key": "D",
          "text": "因为标准以太网网卡硬件 DMA 缓冲区固定为 1472 字节，收到超长 UDP 帧会直接触发内存越界导致驱动异常复位"
        }
      ],
      "answer": "C",
      "explanation": "记住这个超实用的算术公式：**`1500 - 20(IPv4头) - 8(UDP头) = 1472 字节`**（而 TCP 的对应最大段长 **MSS** 则是 `1500 - 20 - 20 = 1460 字节`）！UDP 本身不像 TCP 那样自动按 MSS 切段，如果你一口气 `sendto(4000)`，IP 层只能硬切成 3 片发出去——在丢包率 5% 的无线网络里，3 片全到的概率立刻掉成 `0.95^3 = 85.7%`（丢任何 1 片整包全废！），所以控制单包 UDP 负载不超链路 MTU 避免 IP 分片是高性能 UDP 编程的第一铁律！"
    },
    {
      "id": "v2-net-skt-1",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "Socket编程",
        "TCP服务端",
        "API流程"
      ],
      "question": "200 页 PDF《网络编程篇》第 2 题：编写标准 Linux TCP **服务器端** 与 **客户端** Socket 程序时，两者的核心系统调用顺序分别是？",
      "options": [
        {
          "key": "A",
          "text": "服务端须先调 `connect()` 绑定对端再调 `bind()` 监听；客户端也必须依次调用 `listen()` 和 `accept()` 才能完成三次握手"
        },
        {
          "key": "B",
          "text": "服务端：`bind() → accept() → socket() → listen() → recv/send → close()`；客户端：`listen() → accept() → connect() → send/recv`"
        },
        {
          "key": "C",
          "text": "服务端：`socket() → bind() → listen() → accept() → recv/send → close()`；客户端：`socket() → connect() → send/recv → close()`"
        },
        {
          "key": "D",
          "text": "服务端在 `accept()` 返回新连接后，依然复用传给 `listen()` 的原始监听 fd 与该客户端收发业务数据并最终关闭它"
        }
      ],
      "answer": "C",
      "explanation": "顺便重点防踩 **D 选项的经典编程错**：服务端 `socket()` 建出来的是**监听套接字 `listen_fd`**（门童，只管迎客）；每来一个新客户端完成三次握手，`accept(listen_fd, ...)` 会返回一个**全新的已连接套接字 `conn_fd`**（专属服务员）！后续跟这个客户端的 `recv()/send()` 必须走 **`conn_fd`**，千万别拿 `listen_fd` 去 `recv()`！"
    },
    {
      "id": "v2-net-skt-2",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "Socket",
        "listen",
        "backlog",
        "三次握手"
      ],
      "question": "在 TCP 服务端调用 `listen(fd, backlog)` 之后，客户端发来 `connect()`，TCP 的三次握手实际是在服务端调用 **`accept()` 之前** 还是 **在 `accept()` 里面** 完成的？",
      "options": [
        {
          "key": "A",
          "text": "每次调用 `accept()` 仅负责推进三次握手中的单个阶段，服务端必须连续调用 3 次 `accept()` 才能建立 1 条连接"
        },
        {
          "key": "B",
          "text": "三次握手由内核协议栈后台完成并置入全连接队列；`accept()` 只是从该队列中取出已建好的 `conn_fd`"
        },
        {
          "key": "C",
          "text": "服务端应用线程必须先阻塞进入 `accept()` 调用内部后，内核协议栈才开始响应客户端的第一次 `SYN` 握手包"
        },
        {
          "key": "D",
          "text": "`listen()` 的 `backlog` 参数直接限定了服务端进程在整个生命周期内允许同时在线的 TCP 客户端连接总数上限"
        }
      ],
      "answer": "B",
      "explanation": "揭破很多初学者的错觉：`accept()` 压根不参与网络三次握手！内核维护着两张队列：**半连接队列（SYN Queue，存收到 SYN 但没收完第 3 次 ACK 的连接）**和**全连接队列（Accept Queue，存已经完成三次握手、静等应用层 `accept()` 领走的连接，长度受 `min(backlog, somaxconn)` 限制）**！所以哪怕服务端应用层卡顿一时没来得及调 `accept()`，客户端的 `connect()` 照样已经返回成功了——直到全连接队列塞满溢出才开始丢弃新连接！"
    },
    {
      "id": "v2-net-end-1",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "网络字节序",
        "大小端",
        "htons",
        "htonl"
      ],
      "question": "在 STM32（LwIP）或 x86/ARM Linux（均采用小端序）编写 Socket 程序设置端口号 `8080`（`0x1F90`）时，为什么必须写成 `addr.sin_port = htons(8080);` 而不能直接写 `addr.sin_port = 8080;`？",
      "options": [
        {
          "key": "A",
          "text": "因为 `htons()` 会把 16 位无符号整型的端口号格式化为 ASCII 字符串 `\"8080\"` 写入 `sockaddr_in` 结构体"
        },
        {
          "key": "B",
          "text": "TCP/IP 统一规定网络字节序为大端；小端主机不调 `htons` 会把 `0x1F90` 错当成 `0x901F`（36895）致连错端口"
        },
        {
          "key": "C",
          "text": "因为 RFC 规定网络字节序采用小端序，而 x86 与 ARM Cortex-M 处理器默认采用大端序，必须经 `htons` 翻转"
        },
        {
          "key": "D",
          "text": "因为 `htons()` 会对 16 位端口号执行校验编码与位混淆，防止中间路由器在转发报文时篡改目标监听端口号"
        }
      ],
      "answer": "B",
      "explanation": "和前面 C 模块的联合体/BH1750 大小端完美呼应！网络世界里连着 x86、ARM、MIPS、PowerPC 各种大小端不同的机器，RFC 一锤定音：**所有网络协议头字段统一采用大端序（网络字节序）**！记住四兄弟命名：**`h` = Host（主机序）、`n` = Network（网络序）、`s` = short(16位，如端口)、`l` = long(32位，如 IPv4 地址)** → 发送/填结构用 `htons`/`htonl`，接收/读取用 `ntohs`/`ntohl`！"
    },
    {
      "id": "v2-net-end-2",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "IP转换",
        "inet_pton",
        "字节序",
        "Socket"
      ],
      "question": "在现代 C/Linux 网络编程中，将点分十进制 IP 字符串（如 `\"192.168.1.10\"`）转换为网络字节序二进制结构存入 `sockaddr_in` 时，推荐使用 **`inet_pton()`** 替代老旧的 `inet_addr()`。主要原因是？",
      "options": [
        {
          "key": "A",
          "text": "`inet_pton` 兼容 IPv4/v6 且线程安全；老 `inet_addr` 仅支 IPv4 且混淆 `255.255.255.255` 与 `-1`"
        },
        {
          "key": "B",
          "text": "`inet_pton()` 内置了 NAT 映射查询功能，能够自动把 `192.168.x.x` 等局域网私有 IP 翻译成公网可路由的固定 IP 地址"
        },
        {
          "key": "C",
          "text": "`inet_pton()` 输出的是主机小端序文本结构，可直接供应用层按主机序运算，不需要再转换成大端网络字节序写入协议头"
        },
        {
          "key": "D",
          "text": "老旧的 `inet_addr()` 每次调用都会向本地配置的 DNS 服务器发起一次阻塞式网络查询，在高并发初始化场景下耗时极长"
        }
      ],
      "answer": "A",
      "explanation": "`p` = Presentation（可读文本字符串），`n` = Network（网络字节序二进制）——`inet_pton()`（文本→二进制）和 `inet_ntop()`（二进制→文本）既支持 `AF_INET`（IPv4）又支持 `AF_INET6`（IPv6），还彻底根治了老 `inet_ntoa()` 内部用 `static` 全局缓冲导致的**不可重入多线程串扰大坑**（又和模块 1 的可重入知识点串上了！）！"
    },
    {
      "id": "v2-net-osi-1",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "TCP/IP四层",
        "OSI模型",
        "协议分层"
      ],
      "question": "对比 TCP/IP 四层模型各层与典型协议的归属对应，下列**全部对应正确**的是？",
      "options": [
        {
          "key": "A",
          "text": "`ping` 命令依赖的 ICMP 属于应用层诊断协议，默认运行在传输层 TCP 80 端口之上并需要经历完整三次握手"
        },
        {
          "key": "B",
          "text": "应用层（TCP/UDP/HTTP） · 传输层（ICMP/DNS） · 网络层（Ethernet MAC） · 网络接口层（IPv4/IPv6）"
        },
        {
          "key": "C",
          "text": "应用层（HTTP/MQTT/DNS） · 传输层（TCP/UDP） · 网络层（IP/ICMP/ARP） · 网络接口层（Ethernet/Wi-Fi）"
        },
        {
          "key": "D",
          "text": "ARP 协议属于传输层地址映射服务，通过 UDP 53 端口向局域网内所有主机完成端口号到 MAC 地址的动态翻译"
        }
      ],
      "answer": "C",
      "explanation": "记准高频常考的几个小协议归属：`ping` 用的 **ICMP** 直接封装在 IP 包里，属于**网络层**（没有端口号！故 A 错）；**HTTP / MQTT / FTP / DNS / DHCP** 属于**应用层**（其中 DNS 常规查域名走 UDP 53、区域传送/超大响应走 TCP 53）；**TCP / UDP** 属于**传输层**（端到端端口号寻址）；**IP** 管跨网段路由寻址，**Ethernet MAC** 管同一局域网内逐跳物理转发！"
    },
    {
      "id": "v2-net-osi-2",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "路由器",
        "交换机",
        "IP地址",
        "MAC地址"
      ],
      "question": "你的智能天气时钟（通过家庭路由器 Wi-Fi）向远端阿里云气象服务器发送一个 HTTP 请求包。在这个数据包穿越途经的 8 台公网路由器到达服务器的全过程中，包里的 **源/目的 IP 地址**（忽略 NAT 变化）和 **源/目的 MAC 地址** 如何变化？",
      "options": [
        {
          "key": "A",
          "text": "源/目的 MAC 地址从 ESP32 网卡直达阿里云服务器全程保持不变，而 IP 地址每经过一跳路由器都会被重写"
        },
        {
          "key": "B",
          "text": "数据包一旦离开家庭局域网进入公网路由器，以太网 MAC 帧头便彻底剥离且后续所有跳段不再封装链路层帧头"
        },
        {
          "key": "C",
          "text": "源/目的 IP 地址与 MAC 地址在穿越沿途 8 台路由器时均保持原样，路由器转发时只改写 TCP 头部端口号"
        },
        {
          "key": "D",
          "text": "源/目的 IP 地址标识起终点全程不变；源/目的 MAC 地址每经过一跳路由器都会改写为当前出入口 MAC"
        }
      ],
      "answer": "D",
      "explanation": "用“寄跨省快递”秒懂网络层与链路层分工：**IP 地址**是快递单上不变的“寄件人（杭州）→ 收件人（北京）”；**MAC 地址**则是每一段物流接力的“当前货车车牌 → 下一站中转仓车牌”！每过一台三层路由器，拆掉旧链路层帧头、查路由表确定下一跳、重新封装新的源/目的 MAC 帧头继续往前送！（记死：无 NAT 时端到端 IP 始终锁定起点与终点，而 MAC 地址只在当前这一跳的局域网链路内有效！）"
    },
    {
      "id": "v2-net-hdr-1",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "TCP头部",
        "RST",
        "FIN",
        "异常断开"
      ],
      "question": "用 Wireshark 抓包排查嵌入式设备与服务器通信异常时，发现连接突然被一个带 **`RST`（Reset）** 标志的 TCP 报文强行打断，而不是正常的 `FIN`。以下哪种情况**最常见**会触发 `RST` 报文？",
      "options": [
        {
          "key": "A",
          "text": "双方正常收发完完整 HTTP 响应数据后，客户端主动调用 `close()` 优雅关闭连接"
        },
        {
          "key": "B",
          "text": "客户端发起三次握手的第一次请求时，用于主动同步双方的初始序列号并初始化连接状态"
        },
        {
          "key": "C",
          "text": "接收端内核接收缓冲区暂时写满，需要立即通知对端发送窗口降为零并暂停发送数据"
        },
        {
          "key": "D",
          "text": "连接目标主机未监听的端口，或向已崩溃重启/早已释放的半开连接继续发送数据包"
        }
      ],
      "answer": "D",
      "explanation": "区分优雅告别（`FIN`）与粗暴掀桌（`RST`）：`FIN` 是走四次挥手把缓冲区里剩的话说完再拜拜；**`RST`** 是协议栈遇到彻底无法继续的硬错误（端口没人听、对端进程崩溃重启后压根不认识你这条旧连接、或程序设置 `SO_LINGER` 强行丢弃缓冲硬关）时，直接一脚踹翻连接，接收方立刻报错 `Connection reset by peer (ECONNRESET)`，且发 `RST` 的一方**不进入 `TIME_WAIT`**！"
    },
    {
      "id": "v2-net-hdr-2",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "TCP头部",
        "心跳保活",
        "Keepalive",
        "网线拔断"
      ],
      "question": "嵌入式设备通过 TCP 长连接连着云端服务器，如果此时**没有数据收发**，有人突然直接**拔掉了设备网线**（或路由器断电，设备根本来不及发任何 FIN/RST）。如果不开启任何保活机制，服务端能立刻察觉设备掉线吗？工程标准解法是什么？",
      "options": [
        {
          "key": "A",
          "text": "不能，静默期对端无感知仍处 `ESTABLISHED`；应做应用层心跳（如 30 秒 Ping/Pong）检测断线重连"
        },
        {
          "key": "B",
          "text": "能，网线拔断瞬间服务端阻塞中的 `recv()` 会在 10 毫秒内收到内核中断并返回 `0`，直接通知应用层设备已掉线"
        },
        {
          "key": "C",
          "text": "能，一旦物理网线被拔断，以太网 PHY 芯片便会自动跨越公网向远端阿里云服务器发送一帧 `FIN` 报文通知下线"
        },
        {
          "key": "D",
          "text": "无需应用层干预，Linux 内核默认已全局开启 TCP Keepalive 且每 1 秒发一次探测包，几秒内即可感知断连"
        }
      ],
      "answer": "A",
      "explanation": "每个做物联网设备（ESP32/4G模组/Linux网关）连云平台必踩的认知坑！拔网线或设备直接断电，线上**一个字节都不会发出来**，云端根本不知道设备已经“死”了！而系统自带的 TCP Keepalive 默认关闭、即便打开默认也要等 **2 小时（7200 秒）** 才发第一次探测包（D 错），且穿不过某些只看应用流量的代理网关。所以物联网长连接 100% 要做**应用层心跳（例如 MQTT 自带 `PINGREQ/PINGRESP` 心跳保活）**，连续 2~3 个心跳周期无回复立刻判定断线并触发重连！"
    },
    {
      "id": "v2-net-dns-1",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "DNS",
        "域名解析",
        "hosts",
        "网络基础"
      ],
      "question": "你的天气时钟 ESP32 请求 `api.seniverse.com` 时，首先要把域名解析成 IPv4 地址。关于主机本地域名解析流程及如何在本机临时干预域名指向（如测试时把域名指到内网调试服务器），下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "依次查应用缓存→本地 `hosts`→本地 DNS（递归/迭代查根/顶级/权威）；改本机 `hosts` 即可覆盖域名指向"
        },
        {
          "key": "B",
          "text": "DNS 协议位于 TCP/IP 网络层与链路层之间，主要负责将局域网内的 IPv4 地址翻译成 48 位网卡 MAC 地址"
        },
        {
          "key": "C",
          "text": "DNS 解析为了保证记录绝对实时，总是直接绕过本地缓存和 `hosts` 文件，每次请求都直连根域名服务器查询"
        },
        {
          "key": "D",
          "text": "为防止域名解析结果被篡改或丢包，标准 DNS 域名查询强制只能走 TCP 53 端口，协议禁止使用 UDP 传输"
        }
      ],
      "answer": "A",
      "explanation": "把 **DNS（域名 → IP，应用层，常规走 UDP 53）** 和 **ARP（IP → MAC，网络/链路层间，局域网广播请求+单播回复）** 分得清清楚楚，绝不混为一谈！改 `/etc/hosts`（Windows 在 `C:\\Windows\\System32\\drivers\\etc\\hosts`）把线上接口域名指到自己电脑跑的 Mock 测试服务器，是日常联调嵌入式联网设备的超常用小技巧！"
    },
    {
      "id": "v2-net-dns-2",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "ARP",
        "MAC地址",
        "局域网通信",
        "广播"
      ],
      "question": "同一局域网内，开发板 A（`192.168.1.10`）第一次想给同网段的电脑 B（`192.168.1.20`）发数据包，但 A 的 ARP 缓存表里还没有 B 的 MAC 地址。A 是如何拿到 B 的 MAC 地址的？",
      "options": [
        {
          "key": "A",
          "text": "ARP 交互采用“单播问、广播答”机制：A 先发单播 ARP Request 试探，B 收到后向全网所有路由器发广播 ARP Reply"
        },
        {
          "key": "B",
          "text": "A 先通过默认网关向公网 `8.8.8.8` DNS 服务器发起递归查询，获取 `192.168.1.20` 对应的网卡物理 MAC 地址"
        },
        {
          "key": "C",
          "text": "同一子网内通信无需经过 ARP 解析，A 直接截取 B 的 IP 地址低 4 字节补齐前缀后充当目的 MAC 帧头发送"
        },
        {
          "key": "D",
          "text": "A 在局域网发以太网广播 ARP Request（目标 MAC 全 `FF`）询问该 IP；B 收到后回单播 ARP Reply 告知 MAC"
        }
      ],
      "answer": "D",
      "explanation": "记住 ARP 交互口诀：**“广播问（谁有这个 IP？），单播答（我就是，这是我 MAC！）”**（A 刚好说反了！）。如果目标 IP 和自己**不在同一个子网**（通过子网掩码按位与算出来网络号不同），开发板 A 就会去 ARP 查询**默认网关（路由器）的 MAC 地址**，把包封装给网关帮着跨网转发出去！"
    },
    {
      "id": "v2-net-ngl-1",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "Nagle算法",
        "TCP_NODELAY",
        "延迟确认",
        "实时控制"
      ],
      "question": "用 TCP 给一台机器人/机械臂实时下发 20 字节的微小控制指令（要求延迟 `< 5ms`），结果实测每次控制指令竟卡顿延迟高达 **`40 ms`**！抓包排错后给 Socket 加上 **`setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &on, sizeof(on))`**，延迟瞬间降回 `< 1ms`。造成那 40ms 卡顿的经典罪魁祸首是？",
      "options": [
        {
          "key": "A",
          "text": "40ms 延迟源于物理层以太网帧校验与交换机存储转发排队，`TCP_NODELAY` 会向交换机发送高优先级抢占信令"
        },
        {
          "key": "B",
          "text": "Nagle 算法（攒包等 `ACK`）撞上接收端 40ms 延迟确认死等；`TCP_NODELAY` 禁用 Nagle 立即发包"
        },
        {
          "key": "C",
          "text": "`TCP_NODELAY` 跳过了内核协议栈的校验和计算、重传定时器与滑动窗口检查，使控制指令小包直接交由网卡发出"
        },
        {
          "key": "D",
          "text": "开启 `TCP_NODELAY` 会强迫发送端先在内核缓冲区攒满 64KB 完整数据块再批量突发，从而大幅降低单次控制延迟"
        }
      ],
      "answer": "B",
      "explanation": "网络调优面试的顶级加分题——**Nagle 算法 + Delayed ACK 死亡组合**！\n- **Nagle 算法**原本出于好意：发 1 字节数据却背 40 字节 TCP+IP 头太浪费，所以规定“只要还有前一个小包在途没收到 ACK，新来的小包先在发送端憋着凑大包一起发”；\n- **Delayed ACK** 也出于好意：接收端收到包不立刻回纯 ACK，憋个 **40ms** 看看应用层有没有响应数据可以顺便捎带回去；\n- 结果两边撞一起：**发送端在等对端回 ACK 才发第 2 包，接收端在憋 40ms 延迟 ACK 等捎带**——每次交互白白卡死 40ms！对于 SSH 敲键盘、机械臂实时遥控、高频小包通信，果断设 **`TCP_NODELAY = 1`** 关掉 Nagle！"
    },
    {
      "id": "v2-net-ngl-2",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "糊涂窗口综合症",
        "滑动窗口",
        "TCP优化"
      ],
      "question": "200 页 PDF《网络编程篇》第 11 题提到“滑动窗口过小怎么办（糊涂窗口综合症, Silly Window Syndrome）”：当接收端应用层读得很慢，每次只腾出 1~2 字节空间就急着通告 `rwnd = 2`，发送端跟着每次只发 2 字节（背着 40 字节协议头），有效带宽暴跌 95%。接收端 TCP 协议栈抑制该现象的标准策略（Clark 算法）是？",
      "options": [
        {
          "key": "A",
          "text": "接收端检测到应用层消费速率过慢且剩余窗口低于阈值时，立刻发送 `RST` 报文强行断开连接以释放链路带宽"
        },
        {
          "key": "B",
          "text": "接收端通过 TCP 选项协商开启极限头部压缩，将 40 字节 IP+TCP 头部削减至 0 字节后直接传输 2 字节裸数据"
        },
        {
          "key": "C",
          "text": "接收端在空闲缓冲达到至少 1 个 MSS 或总容量一半前，先通告零窗口 `rwnd = 0` 捂住不放，腾出空间后再开大窗口"
        },
        {
          "key": "D",
          "text": "接收端每收到 1 字节小包就连续回复多个重复 `ACK` 触发发送端快重传，迫使发送方把拥塞窗口缩小至更细粒度"
        }
      ],
      "answer": "C",
      "explanation": "记住这对黄金搭档：**发送端防糊涂窗口靠 Nagle 算法（小包先攒着），接收端防糊涂窗口靠 Clark 算法（窗口太小时先装死报 `rwnd = 0`，等腾出 ≥ 1 MSS 或半个缓冲再爽快放开大窗口）**！两头一配合，彻底消灭“40 字节大卡车拉 1 字节货物”的荒唐浪费。（注：如果对端交互式小包对实时性极敏感，应用层可在发送端开 `TCP_NODELAY` 关闭 Nagle 算法来降低延迟。）"
    },
    {
      "id": "v2-net-ip6-1",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "IPv4",
        "IPv6",
        "网络协议"
      ],
      "question": "对比 **IPv4** 与 **IPv6** 的核心协议演进，下列描述完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "IPv6 要求沿途每一台中间路由器在转发超长报文时，都必须重新执行分片重组并逐跳重算 IPv6 基本头部校验和"
        },
        {
          "key": "B",
          "text": "IPv6 将地址长度扩展为 64 位，且完全向后兼容可直接把精简后的 IPv6 地址写入传统 32 位 IPv4 头部字段转发"
        },
        {
          "key": "C",
          "text": "IPv6 依然依赖二层 ARP 广播协议解析局域网 MAC 地址，且引入更多可变长基本头部字段导致路由查表更复杂"
        },
        {
          "key": "D",
          "text": "IPv6 地址扩至 128 位，头部固定 40 字节（去校验和与中间路由分片提速），并以 NDP 邻居发现取代 ARP 广播"
        }
      ],
      "answer": "D",
      "explanation": "记准 IPv6 四大革新点（200 页 PDF 第 22 题）：① **128 位海量地址**（地球每粒沙子都能分到海量公网 IP，原生无需 NAT）；② **固定 40 字节精简头**（去掉了每跳都要重算的 IP 校验和、去掉了中间路由器分片只允许源端做路径 MTU 发现，大幅解放路由器算力！）；③ 支持无状态地址自动配置（SLAAC）与基于 ICMPv6 的 **NDP** 替代 ARP 广播；④ 原生内置 IPSec 支持。"
    },
    {
      "id": "v2-net-cid-1",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "子网掩码",
        "CIDR",
        "IP地址",
        "计算推演"
      ],
      "question": "给嵌入式开发板配置静态 IP 为 `192.168.10.130/26`（CIDR 前缀 `/26` 对应子网掩码 `255.255.255.192`）。该网段的**网络地址**、**广播地址**以及**最多可分配的可用主机 IP 数**分别是？",
      "options": [
        {
          "key": "A",
          "text": "网络号 `192.168.10.128` · 广播地址 `192.168.10.192` · 可用主机 `64` 台"
        },
        {
          "key": "B",
          "text": "网络号 `192.168.10.0` · 广播地址 `192.168.10.255` · 可用主机 `254` 台"
        },
        {
          "key": "C",
          "text": "网络号 `192.168.10.130` · 广播地址 `192.168.10.254` · 可用主机 `60` 台"
        },
        {
          "key": "D",
          "text": "网络号 `192.168.10.128` · 广播地址 `192.168.10.191` · 可用主机 `62` 台"
        }
      ],
      "answer": "D",
      "explanation": "手算 CIDR 子网 3 秒不出错：`/26` 说明主机位还剩 `32 - 26 = 6` 位，每个子网块大小是 `2^6 = 64`（依次为 `0~63`、`64~127`、`128~191`、`192~255`）。`130` 落在 **`128 ~ 191`** 这一块里！首地址 `.128` 是网络号、尾地址 `.191` 是广播地址，扣掉首尾 2 个保留地址，可用主机数 = **`64 - 2 = 62` 台**（`.129 ~ .190`）！如果这时你电脑配成 `192.168.10.100/26`（在 `64~127` 块），虽然看着都是 `192.168.10.x`，其实已经不在同一子网，直连网线 `ping` 必然不通！"
    },
    {
      "id": "v2-net-htp-1",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "HTTP",
        "Keep-Alive",
        "无状态",
        "ESP32"
      ],
      "question": "在你的天气时钟里，STM32 通过 ESP32 发出 HTTP/1.1 `GET` 请求拉取天气 JSON 数据。关于 HTTP/1.1 协议的核心特点，下列说法准确的是？",
      "options": [
        {
          "key": "A",
          "text": "无状态文本协议（头体以 `\\r\\n\\r\\n` 分隔）；HTTP/1.1 默认 `keep-alive` 复用底层 TCP 连接"
        },
        {
          "key": "B",
          "text": "HTTP/1.1 直接运行在无连接的 UDP 传输层协议之上，无需三次握手即可并发拉取多个天气 JSON 接口数据"
        },
        {
          "key": "C",
          "text": "HTTP/1.1 规范强制规定每次请求拉取天气 JSON 后必须立即四次挥手断开，绝不允许复用已有底层 TCP 连接"
        },
        {
          "key": "D",
          "text": "HTTP 响应状态码 `404` 代表服务端代码内部崩溃抛异常，而 `500` 则代表客户端请求的接口路径或静态资源不存在"
        }
      ],
      "answer": "A",
      "explanation": "写 ESP32 AT 裸发 HTTP 请求时记住两个核心格式细节：① 请求头每行以 `\\r\\n` 结尾、请求头结束必须多跟一个**空行 `\\r\\n\\r\\n`**，而且 HTTP/1.1 **必须带 `Host:` 头**（否则云端反代直接报 `400 Bad Request`！）；② 解析响应体时看 `Content-Length`（按定长收）或 `Transfer-Encoding: chunked`（分块收）！常见状态码速记：`200 OK`、`301/302 重定向`、`400 请求格式错`、`401/403 未认证/无权限`、`404 资源不存在`、`500/502/503 服务端异常`。"
    },
    {
      "id": "v2-net-syn-1",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "SYN Flood",
        "半连接队列",
        "SYN Cookies",
        "网络安全"
      ],
      "question": "经典的 **SYN Flood 拒绝服务攻击** 是如何利用 TCP 三次握手漏洞瘫痪服务器的？Linux 内核常用什么核心防御机制缓解它？",
      "options": [
        {
          "key": "A",
          "text": "攻击者持续伪造海量 `FIN` 断连报文把服务器磁盘日志与句柄撑爆；核心防御是将监听服务全部切换为无状态 UDP 协议"
        },
        {
          "key": "B",
          "text": "伪造海量源 IP 狂发 `SYN` 不回 `ACK` 塞爆半连接队列；`SYN Cookies` 把状态编进 `SYN+ACK` 序号，免槽位抗攻击"
        },
        {
          "key": "C",
          "text": "SYN Flood 专门针对客户端本地的 `TIME_WAIT` 端口回收队列实施耗尽攻击，对高并发服务端连接接入几乎没有影响"
        },
        {
          "key": "D",
          "text": "只需将服务端 TCP 监听端口从明文 `80` 迁移到加密 `443` 并启用 HTTPS 证书，就能从握手原理上彻底免疫 SYN Flood"
        }
      ],
      "answer": "B",
      "explanation": "**SYN Cookies** 的设计堪称密码学与网络协议结合的神来之笔：当半连接队列快爆满时，内核干脆**不再为新来的 `SYN` 分配内存槽位**，而是用 `(源IP, 源端口, 目的IP, 目的端口, 时间戳, 秘钥)` 算一个哈希值当成自己回复的 `SYN+ACK` 的初始序号 `ISN` 发出去！如果对方是伪造源 IP 的攻击者，根本收不到也不会回 ACK，服务器 0 内存损失；如果是正常真实客户端，回来的第三次 `ACK` 里带着 `ISN + 1`，服务器一验哈希合法，当场重建连接放进全连接队列！"
    },
    {
      "id": "v2-net-reu-1",
      "category": "网络与Socket基础",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "SO_REUSEADDR",
        "TIME_WAIT",
        "bind失败",
        "Socket编程"
      ],
      "question": "在 WSL2 或嵌入式 Linux 上调试自己写的 TCP 服务器程序时，按 Ctrl+C 停掉刚服务过客户端的程序，立刻重新启动它，`bind()` 经常直接报错 **`Address already in use (EADDRINUSE)`**，等 1 分钟再启动又好了。怎么在代码里彻底消除这个烦人的重启阻塞？",
      "options": [
        {
          "key": "A",
          "text": "因内核端口表在进程退出后无法自动解锁，每次重启服务前都必须通过重启网卡驱动或操作系统才能彻底清空占用"
        },
        {
          "key": "B",
          "text": "上次主动关闭使端口滞留 60 秒 `TIME_WAIT`；在 `bind()` 前设 `SO_REUSEADDR` 即可允许立即重绑该端口"
        },
        {
          "key": "C",
          "text": "报错 `Address already in use` 说明同一台 Linux 主机在内核层面同时只允许创建一个处于监听状态的 TCP Socket"
        },
        {
          "key": "D",
          "text": "在服务端成功调用 `accept()` 接收首个连接后再设置 `SO_REUSEADDR`，下次进程重启即可跳过 `bind()` 直接监听"
        }
      ],
      "answer": "B",
      "explanation": "写 Linux TCP 服务器的**第一行标配肌肉记忆**：`socket()` 刚建完、`bind()` 之前，无脑加上 **`SO_REUSEADDR`**！否则只要服务进程主动断开或崩溃退出，原监听端口上有连接进了 60 秒 `TIME_WAIT`，看门狗/运维想 1 秒内把服务拉起恢复业务时直接 `bind()` 失败启动不了！加了 `SO_REUSEADDR` 后，允许立刻重新 `bind()` 处于 `TIME_WAIT` 的端口（但依然绝不会允许两个活着的普通服务抢绑同一 IP:Port 造成冲突），是生产级服务必备！"
    },
    {
      "id": "v2-alg-rb-1",
      "category": "数据结构与嵌入式算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "RingBuffer",
        "环形队列",
        "判空判满",
        "数据结构"
      ],
      "question": "嵌入式串口/DMA/日志最核心的数据结构就是 **定长数组环形队列（RingBuffer）**，维护写指针 `head` 和读指针 `tail`（均在 `0 ~ N-1` 间循环）。如果不额外引入计数器 `count`，仅用 `head` 和 `tail` 区分“队空”与“队满”（两者若写满全 N 格都会出现 `head == tail` 歧义），最经典的空间换无歧义解法是？",
      "options": [
        {
          "key": "A",
          "text": "队列写满时无需检测边界，允许新数据直接覆盖 `tail` 所指的未读旧字节，因此数据结构天然不存在队满歧义"
        },
        {
          "key": "B",
          "text": "直接依据指针数值大小区分状态：当 `head > tail` 时判定队满、当 `head < tail` 时判定队空，无需额外槽位"
        },
        {
          "key": "C",
          "text": "预留 1 槽位（容量 `N-1`）：约定 `head == tail` 为空、`(head + 1) % N == tail` 为满"
        },
        {
          "key": "D",
          "text": "让 `head` 写指针始终固定为 `0` 不动，每次数据出队时通过 `memmove` 把剩余全部元素依次向前搬移 1 格"
        }
      ],
      "answer": "C",
      "explanation": "牢记 RingBuffer 三种经典判空判满方案及嵌入式首选：\n1. **浪费 1 格法（本题 C）**：`head == tail` 空，`(head + 1) % N == tail` 满，逻辑极简；\n2. **加 `count` 计数器法**：能用满全部 `N` 格，但单生产单消费并发时生产者 `count++`、消费者 `count--` 会形成双向读改写竞态，必须加锁/关中断！\n3. **Linux `kfifo` 终极无锁神技（下一题考！）**：让 `head` 和 `tail` 一直**无符号单调递增不取模**，仅在寻址数组时用 `buf[head & (N - 1)]`——既用满全部 `N` 格（`head == tail` 空、`head - tail == N` 满），又做到**单生产者单消费者完全无锁**！"
    },
    {
      "id": "v2-alg-rb-2",
      "category": "数据结构与嵌入式算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "RingBuffer",
        "位运算优化",
        "2的幂",
        "kfifo"
      ],
      "question": "在 STM32 上实现高频串口/SPI 环形缓冲时，老工程师总是把缓冲区容量 `N` 严格设为 **2 的整数次幂**（如 `256`、`512`、`1024`），并把取模回绕 `idx = (idx + 1) % N;` 改写成 `idx = (idx + 1) & (N - 1);`。核心性能与工程收益是？",
      "options": [
        {
          "key": "A",
          "text": "用单周期按位与 `& (N - 1)` 替代耗时除法取模 `%`；配合无符号单调递增索引（`kfifo`），溢出回绕后 `in - out` 仍准确"
        },
        {
          "key": "B",
          "text": "将容量设为 2 的整数次幂后，STM32 硬件 DMA 控制器能自动识别环形边界并动态阻塞发送端，从而永不丢数据"
        },
        {
          "key": "C",
          "text": "利用按位与 `&` 运算取代取模 `%` 后，编译器会自动将环形缓冲数组占用的物理 SRAM 字节空间压缩减少一半"
        },
        {
          "key": "D",
          "text": "当缓冲区长度 `N = 100` 时，`(idx + 1) & 99` 在所有下标上也严格等价于 `% 100`，选 2 的幂仅为代码风格对齐"
        }
      ],
      "answer": "A",
      "explanation": "把位运算、无符号回绕和 Linux 内核 **`kfifo`** 神技三合一！在无硬件除法器的 Cortex-M0（或频繁进 ISR 的 M3/M4）里，一次 `%` 除法取模可能吃掉十几到几十个周期，而当 `N = 2^k` 时，`N - 1` 的二进制低 `k` 位全为 `1`，`x & (N - 1)` **1 个时钟周期**瞬间完成取模！更绝的是 Linux `kfifo` 的设计：`uint32_t in, out;` 永远自增不取模，存了多少字节直接算 `(uint32_t)(in - out)`（哪怕 `in` 过了 `0xFFFFFFFF` 回绕到 `0`，无符号减法依然精准！），只有落到物理数组才写 `buf[in & (N - 1)]`！（切记 D 错：只有 `N` 为 2 的幂时 `& (N-1)` 才等价 `% N`！）"
    },
    {
      "id": "v2-alg-rb-3",
      "category": "数据结构与嵌入式算法",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "RingBuffer",
        "SPSC无锁",
        "ISR",
        "内存屏障"
      ],
      "question": "在 STM32 单核上，UART 中断（唯一生产者）只往 RingBuffer 写数据并推进 `head`，主循环（唯一消费者）只读数据并推进 `tail`（即 SPSC 单生产单消费模型）。想实现**完全免关中断的无锁安全通信**，生产者写入一字节时的两步操作顺序必须严格是？",
      "options": [
        {
          "key": "A",
          "text": "先执行 `head++` 原子抢占新槽位，再通过内存屏障把新字节写入 `buf[(head - 1) & mask]`，可防止中断重入覆盖"
        },
        {
          "key": "B",
          "text": "即便有两个不同优先级的中断同时作为生产者并发向同一 RingBuffer 写入数据，这套无锁顺序也同样完全安全"
        },
        {
          "key": "C",
          "text": "两步写入顺序对结果毫无影响，只要把 `head` 和 `tail` 定义为普通 `int` 变量且不加 `volatile`，主循环就不会读错"
        },
        {
          "key": "D",
          "text": "先写 `buf[head & mask] = byte` → 内存屏障 → 最后 `head++`；先 `head++` 会致主循环读旧垃圾"
        }
      ],
      "answer": "D",
      "explanation": "这是嵌入式面试官验证你是否真懂无锁环形缓冲的绝杀追问！\n1. **为什么 SPSC 能无锁？** 生产者**只改 `head`、只读 `tail`**；消费者**只改 `tail`、只读 `head`**！两边根本不争写同一个变量，彻底消灭了双向读-改-写竞态！\n2. **为什么顺序铁打不能反？** 生产者必须先把字节稳稳写进 `buf`，再通过屏障（单核至少 `volatile` + 编译器屏障 `__asm volatile(\"\" ::: \"memory\")`，多核加 `DMB`）把更新后的 `head` 发布出去！同理消费者必须**先读出 `byte = buf[tail & mask]` → 屏障 → 最后才 `tail++`**（先 `tail++` 的话 ISR 立刻以为这格空了把你还没读走的数据盖掉！）；\n3. **严守边界（B 错）**：一旦变成**多生产者（MPSC）**（两个任务/中断都改 `head`），无锁立刻失效，必须加锁或临界区保护！"
    },
    {
      "id": "v2-alg-lst-1",
      "category": "数据结构与嵌入式算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "链表反转",
        "指针操作",
        "手撕算法"
      ],
      "question": "手撕嵌入式 C 面试第一高频链表题——**原地迭代反转单链表**（空间复杂度 `O(1)`，时间 `O(n)`），核心循环内四条指针赋值语句的正确顺序是？",
      "options": [
        {
          "key": "A",
          "text": "`next = cur->next; cur->next = prev; prev = cur; cur = next;`"
        },
        {
          "key": "B",
          "text": "`next = cur->next; cur->next = prev; cur = next; prev = cur;`"
        },
        {
          "key": "C",
          "text": "`next = cur->next; prev = cur; cur->next = prev; cur = next;`"
        },
        {
          "key": "D",
          "text": "`cur->next = prev; next = cur->next; prev = cur; cur = next;`"
        }
      ],
      "answer": "A",
      "explanation": "面试白板手写单链表反转绝不能手抖写反第一行！在把 `cur->next` 掰向身后 `prev` 之前，**第一步必须先拿临时指针 `next` 抓住后面的链表断口 `next = cur->next`**（如果像 D 那样先改 `cur->next = prev`，后半截链表瞬间彻底失联泄漏！）；然后放心把指针掉头 `cur->next = prev`；最后 `prev` 和 `cur` 齐步向前挪一格：`prev = cur; cur = next;`。循环结束 `cur == NULL` 时，新的链表头正好是 **`prev`**！"
    },
    {
      "id": "v2-alg-lst-2",
      "category": "数据结构与嵌入式算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "快慢指针",
        "链表找环",
        "链表中点",
        "算法"
      ],
      "question": "使用 **快慢指针（Floyd 判圈法：`slow` 每次走 1 步、`fast` 每次走 2 步）** 检测单链表是否存在环，并在循环判断条件写成 `while (fast != NULL && fast->next != NULL)`。关于该算法，下列说法完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "时间 `O(n)`、空间 `O(1)`；有环时 `fast` 必追上 `slow`，相遇后一指针归 `head` 均走 1 步，再遇点即环入口"
        },
        {
          "key": "B",
          "text": "因 `fast` 每次前进 2 步而 `slow` 仅走 1 步，在奇数长度环中 `fast` 可能直接跨过 `slow` 导致永远无法相遇而死循环"
        },
        {
          "key": "C",
          "text": "循环条件只需精简为 `while (fast->next != NULL)` 即可安全遍历所有奇偶长度链表，无需先判 `fast != NULL`"
        },
        {
          "key": "D",
          "text": "快慢指针在遍历过程中需要额外开辟 `O(n)` 大小的哈希表来记录已访问节点地址，才能进一步定位环入口节点"
        }
      ],
      "answer": "A",
      "explanation": "顺便记住为什么 `fast` 走 2 步、 `slow` 走 1 步**绝不会跳过 `slow`**（B 错）：一旦两个指针都进了环，每走一轮 `fast` 相对 `slow` 的距离严格缩小 **`2 - 1 = 1` 步**，就像倒计时 `...3 → 2 → 1 → 0`，必然精准归零相遇！而 `while (fast != NULL && fast->next != NULL)` 利用 `&&` 短路，防偶数长度链表 `fast` 跳到 `NULL` 后直接解引用 `fast->next` 触发段错误（C 错）！同样用快慢指针一次遍历还能 `O(1)` 空间秒找链表中点与倒数第 k 个节点！"
    },
    {
      "id": "v2-alg-lst-3",
      "category": "数据结构与嵌入式算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "静态内存池",
        "侵入式链表",
        "RTOS",
        "零malloc"
      ],
      "question": "在 STM32 裸机或 FreeRTOS 固件里维护动态增删的定时器列表或设备列表时，为什么老牌嵌入式架构（如 FreeRTOS `List_t`、Linux `list_head`）偏爱 **“静态节点数组池（Free List）+ 双向侵入式链表”**，而不是每次插入节点都 `malloc(sizeof(node_t))`？",
      "options": [
        {
          "key": "A",
          "text": "静态节点数组池在运行时可自动将溢出的空闲节点换出到片内 Flash，从而突破芯片物理 SRAM 容量上限"
        },
        {
          "key": "B",
          "text": "静态池编译期确定内存上限、零碎片且分配归还严格 `O(1)`；双向侵入式链表已知节点删除仅需 `O(1)` 改指针"
        },
        {
          "key": "C",
          "text": "单向链表在已知目标节点指针时即可 `O(1)` 原地摘除中间节点，而双向链表因多维护前驱指针删除反而需要 `O(n)`"
        },
        {
          "key": "D",
          "text": "因为 C 语言结构体语法禁止链表节点包含指向自身类型的指针成员，必须借助静态数组下标间接索引后继节点"
        }
      ],
      "answer": "B",
      "explanation": "把嵌入式系统级的数据结构设计哲学一次点透：普通算法课写链表动辄 `malloc/free`，放到 7×24 运行的单片机里就是碎片炸弹！预先在 `.bss` 开一个 `static node_t pool[MAX_NODES]` 空闲对象池，需要新节点就从空闲链表头 `O(1)` 摘一个，用完 `O(1)` 挂回空闲链表，**全程 0 次 `malloc`、零碎片、耗时严格恒定 `O(1)`**；再加上双向链表 + `container_of`（Linux `list_head`），删除任意节点仅需改 2 个指针 `O(1)` 搞定！"
    },
    {
      "id": "v2-alg-bit-1",
      "category": "数据结构与嵌入式算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "位运算",
        "2的幂",
        "n&(n-1)",
        "高频手撕"
      ],
      "question": "在校验 RingBuffer 缓冲区大小 `uint32_t n` 是否为 **2 的正整数次幂**（如 `1, 2, 4, 8, ..., 1024`）时，下面哪一行 C 表达式唯一严格正确（含 `n = 0` 边界）？",
      "options": [
        {
          "key": "A",
          "text": "`(n > 0) && ((n & (n - 1)) == 0)`"
        },
        {
          "key": "B",
          "text": "`(n > 0) && ((n % 2) == 0 || n == 1)`"
        },
        {
          "key": "C",
          "text": "`(n > 0) && ((n & (n + 1)) == 0)`"
        },
        {
          "key": "D",
          "text": "`(n >= 0) && ((n & (n - 1)) == 0)`"
        }
      ],
      "answer": "A",
      "explanation": "经典位运算黄金表达式 **`n & (n - 1)`** 的魔力在于：**它精确清除 `n` 的二进制表示中最右边（最低位）的那个 `1`！** 2 的整数次幂二进制里有且仅有 **1 个 `1`**（如 `8 = 0b1000`，`7 = 0b0111`，相与得 `0`）。千万盯紧 **D 选项的边界陷阱**：当 `n == 0` 时，`0 & 0xFFFFFFFF` 也等于 `0`，但 `0` **不是** 2 的幂，所以必须加上 `n > 0`！同理，循环执行 `while (n) { n &= (n - 1); cnt++; }` 就能按“1 的个数”次循环快速算出二进制里有多少个 `1`（Brian Kernighan 算法）！"
    },
    {
      "id": "v2-alg-bit-2",
      "category": "数据结构与嵌入式算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "位运算",
        "异或",
        "字节序翻转",
        "算法技巧"
      ],
      "question": "一个整型数组中有 `2k + 1` 个整数，除了某一个数只出现 **1 次** 外，其余所有数都恰好成对出现 **2 次**。如何在时间 `O(n)`、额外空间 **`O(1)`** 且不修改原数组的前提下找出那个唯一落单的数？",
      "options": [
        {
          "key": "A",
          "text": "对所有元素依次按位异或（`^`），利用 `a ^ a = 0`、`a ^ 0 = a` 与交换结合律抵消成对元素，余值即落单数"
        },
        {
          "key": "B",
          "text": "对所有元素依次按位或（`|`），成对出现的相同元素在位级叠加后会自动抵消清零，余下比特位即落单数"
        },
        {
          "key": "C",
          "text": "若不允许修改原数组，必须先开辟 `O(n)` 辅助哈希表或拷贝后 `O(n log n)` 排序，无法在 `O(1)` 空间内找出"
        },
        {
          "key": "D",
          "text": "对所有元素依次按位与（`&`），利用相同比特位逐位折叠的特性消除成对元素，最终保留的数值即落单数"
        }
      ],
      "answer": "A",
      "explanation": "异或（XOR）的三大神仙性质记住通杀一大片笔试题：① 归零律 `a ^ a = 0`；② 恒等律 `a ^ 0 = a`；③ 交换结合律。全数组异或一遍，成对的数无论挨不挨着全抵消成 0，剩下的就是那个独苗！顺带提醒一个经典坑：**不要炫技用异或交换两个变量 `a ^= b; b ^= a; a ^= b;`**——当 `a` 和 `b` 指向**同一个内存地址**（如排序里 `swap(&arr[i], &arr[i])`）时，第一步 `a ^= a` 直接把值清成 `0` 彻底毁掉数据，老实用临时变量 `tmp` 又快又安全！"
    },
    {
      "id": "v2-alg-bit-3",
      "category": "数据结构与嵌入式算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "字节序转换",
        "位运算",
        "大小端",
        "代码推演"
      ],
      "question": "写一个不依赖标准库 `htonl` 的纯位运算 32 位大小端翻转函数 `swap32(uint32_t x)`，把 `0x12345678U` 翻转成 `0x78563412U`。下面哪一行表达式完全正确？",
      "options": [
        {
          "key": "A",
          "text": "`((x & 0x0F0F0F0FU) << 4) | ((x & 0xF0F0F0F0U) >> 4)`"
        },
        {
          "key": "B",
          "text": "`(x << 16) | (x >> 16)`"
        },
        {
          "key": "C",
          "text": "`((x & 0x000000FFU) << 16) | ((x & 0x0000FF00U) << 8) | ((x & 0x00FF0000U) >> 8) | ((x & 0xFF000000U) >> 16)`"
        },
        {
          "key": "D",
          "text": "`((x & 0x000000FFU) << 24) | ((x & 0x0000FF00U) << 8) | ((x & 0x00FF0000U) >> 8) | ((x & 0xFF000000U) >> 24)`"
        }
      ],
      "answer": "D",
      "explanation": "4 个字节对称换位：byte0（最低字节）左移 24 位到 byte3，byte1 左移 8 位到 byte2，byte2 右移 8 位到 byte1，byte3（最高字节）右移 24 位到 byte0！更有意思的是：在 ARM Cortex-M3/M4 上用 `-O2` 编译这段 C 代码，GCC/Keil 编译器能瞬间认出你的意图，直接把它优化成**单条单周期 ARM 硬件指令 `REV r0, r0`**（16 位翻转对应 `REV16`）！B 项 `(x << 16) | (x >> 16)` 只是把高 16 位和低 16 位互换得 `0x56781234`，并没有反转字节序。"
    },
    {
      "id": "v2-alg-arr-1",
      "category": "数据结构与嵌入式算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "数组",
        "链表",
        "Cache友好",
        "复杂度"
      ],
      "question": "在现代带 Cache 的处理器上对比 **顺序数组** 与 **链表** 的时间复杂度及实际运行性能，下列说法最准确的是？",
      "options": [
        {
          "key": "A",
          "text": "顺序数组无论在尾部追加还是在数组头部插入删除元素，均摊时间复杂度都严格保持在 `O(1)`，无需搬移已有元素"
        },
        {
          "key": "B",
          "text": "双向链表每个节点仅存放有效载荷本身，不存在指针与字节对齐开销，在 32 位 MCU 存 1000 个 `uint8_t` 比数组更省 RAM"
        },
        {
          "key": "C",
          "text": "数组 `O(1)` 随机访问且 Cache 友好，插删 `O(n)`；链表已知位置插删 `O(1)`，访问 `O(n)` 易 Cache Miss"
        },
        {
          "key": "D",
          "text": "链表因节点按需动态分配且无需维护连续下标索引，在顺序遍历与高频随机访问时的实际执行速度都远快于连续数组"
        }
      ],
      "answer": "C",
      "explanation": "特别留意 **B 选项的嵌入式 RAM 账本**：在 32 位 STM32 上存 1000 个 `uint8_t` 采样点，数组只占 **1000 字节**；如果傻傻用双向链表，每个节点 1 字节数据 + 3 字节对齐填充 + 4 字节 `prev` + 4 字节 `next` = **12 字节**，整整膨胀 **12 倍（12KB）** 还不算 Cache Miss！所以元素不大、很少在中间频繁插删时，**数组永远是嵌入式首选**！"
    },
    {
      "id": "v2-alg-arr-2",
      "category": "数据结构与嵌入式算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "双指针",
        "滑动窗口",
        "原地去重",
        "数组算法"
      ],
      "question": "嵌入式面试常考“原地（`O(1)` 额外空间）从已排序数组 `a[0..n-1]` 中移除重复元素，返回不重复部分的新长度”。最标准高效的解法是？",
      "options": [
        {
          "key": "A",
          "text": "快慢双指针：`fast` 遍历，遇 `a[fast] != a[slow]` 写 `a[++slow] = a[fast]`，时间 `O(n)`"
        },
        {
          "key": "B",
          "text": "从左到右扫描，每发现相邻重复元素便用 `memmove` 将右侧剩余所有元素整体前移一格覆盖，总时间复杂度仍为 `O(n)`"
        },
        {
          "key": "C",
          "text": "通过 `malloc` 另开一块等长辅助数组顺次收集唯一值，去重结束后再 `memcpy` 拷贝回原数组，额外空间复杂度仍算 `O(1)`"
        },
        {
          "key": "D",
          "text": "必须先把原有序数组就地逆序，再对每个元素反复执行二分查找定位重复区间并摘除，才能在不耗额外 RAM 下完成去重"
        }
      ],
      "answer": "A",
      "explanation": "快慢双指针法把“每次删一个元素就整体前移”的 `O(n^2)` 暴力做法（B 错，实际是 `O(n^2)`！）一举降到 **`O(n)` 时间 + `O(1)` 空间**！快指针 `fast` 负责探路找新值，慢指针 `slow` 永远指向已整理好的无重复区末尾，只写一次不回头，非常契合嵌入式无额外 RAM 的原地数据处理场景。"
    },
    {
      "id": "v2-alg-bin-1",
      "category": "数据结构与嵌入式算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "二分查找",
        "整数溢出",
        "边界条件",
        "查表"
      ],
      "question": "在你的光学变焦参数表或 NTC 热敏电阻温度-阻值有序查找表中用 **二分查找** 定位区间。老手写中点下标时永远写 `int mid = left + ((right - left) >> 1);` 而不是 `int mid = (left + right) / 2;`，主要为了防范什么隐患？",
      "options": [
        {
          "key": "A",
          "text": "只有改用减法作差方式计算中点下标 `mid`，二分查找算法才能支持在完全无序的随机采样数组里正确定位目标值"
        },
        {
          "key": "B",
          "text": "当 `left` 与 `right` 均较大时，`left + right` 可能发生有符号 `int` 溢出变负导致越界崩溃；作差折半可杜绝溢出"
        },
        {
          "key": "C",
          "text": "将除以 2 改写为右移一位 `>> 1` 后，二分查找的渐近时间复杂度会从 `O(log n)` 进一步优化降至常数级 `O(1)`"
        },
        {
          "key": "D",
          "text": "在 C 语言整数运算规范下，`(left + right) / 2` 与 `left + (right - left) / 2` 即使在较小正数区间内的数学结果也不同"
        }
      ],
      "answer": "B",
      "explanation": "Java JDK 官方库当年真实潜伏了 9 年才被曝光的著名 Bug（Joshua Bloch 专门写了博客纪念）！当数组索引很大时 `left + right > INT_MAX` 直接有符号溢出变负导致数组负下标崩溃！改成 `left + ((right - left) >> 1)`（注意外层括号防 `+` 优先级高于 `>>`！），既绝对不溢出又用右移代替除法，是嵌入式查表代码的标准模板（当然二分查找前提永远是**数组单调有序**，A 错）。"
    },
    {
      "id": "v2-alg-bin-2",
      "category": "数据结构与嵌入式算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "二分查找",
        "循环不变量",
        "死循环",
        "代码推演"
      ],
      "question": "手写左闭右闭区间 `[left, right]` 的标准二分查找代码：\n```c\nint left = 0, right = n - 1;\nwhile (left <= right) {\n    int mid = left + ((right - left) >> 1);\n    if (a[mid] == target) return mid;\n    else if (a[mid] < target) left = mid + 1;\n    else right = mid - 1;\n}\n```\n如果有人把 `else right = mid - 1;` 错写成了 `else right = mid;`，在查找一个不存在的小于 `a[0]` 的值时，会发生什么？",
      "options": [
        {
          "key": "A",
          "text": "循环会在区间长度缩减为 1 时自动终止，并将最接近目标值的边界下标 `0` 作为近似匹配结果安全返回"
        },
        {
          "key": "B",
          "text": "不会发生死循环，只是在 `left == right == 0` 时额外多迭代 1 次，随后下轮条件不成立正常退出并返回 `-1`"
        },
        {
          "key": "C",
          "text": "区间缩至 `left == right == 0` 时 `mid = 0`，`right` 被反复赋为 `0`，恒满足 `left <= right` 而陷入死循环"
        },
        {
          "key": "D",
          "text": "由于 `target` 小于 `a[0]`，左边界 `left` 会被反向推算递减为 `-1`，从而提前打破 `while (left <= right)` 结束循环"
        }
      ],
      "answer": "C",
      "explanation": "二分查找永远写不死循环的唯一秘诀：**坚持“循环不变量”！** 既然开头选了左闭右闭 `[left, right]`（`while (left <= right)`），检查完 `a[mid]` 不是目标后，`mid` 本身必须被**彻底踢出**新区间——左边缩成 `left = mid + 1`，右边缩成 `right = mid - 1`！只要一混用左闭右开写法（`right = mid`）配闭区间条件（`left <= right`），边界必死循环！"
    },
    {
      "id": "v2-alg-srt-1",
      "category": "数据结构与嵌入式算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "排序算法",
        "复杂度",
        "稳定性",
        "嵌入式选型"
      ],
      "question": "对比经典排序算法（快速排序、归并排序、堆排序、直接插入排序）的复杂度、额外空间与稳定性，在资源受限的单片机上对 **10 个传感器采样点** 做中值滤波排序时，下列判断完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "对仅 10 个传感器采样点做中值滤波时，递归归并排序因分治深度极浅，在 RAM 占用与实测耗时上都优于原地插入排序"
        },
        {
          "key": "B",
          "text": "快排最坏 `O(n^2)` 不稳定、归并需 `O(n)` 空间、堆排原地不稳定；10 点采样用插入排序零递归、常数最小最快"
        },
        {
          "key": "C",
          "text": "堆排序兼具稳定性与 `O(n log n)` 最坏上界，但其建堆与下滤过程必须额外开辟一块 `O(n)` 大小的辅助堆数组空间"
        },
        {
          "key": "D",
          "text": "快速排序是严格的稳定排序算法，且只要枢轴固定选取首元素，在任何输入分布下最坏时间复杂度都保证为 `O(n log n)`"
        }
      ],
      "answer": "B",
      "explanation": "把排序算法和嵌入式实战彻底对接：大数组排序记牢三巨头对比（快排平均最快但最坏退化+不稳定、归并稳但要 `O(n)` 空间、堆排最坏也稳 `O(n log n)` 且原地 `O(1)` 空间无递归栈风险！）；但到了单片机里给 **5~15 个 ADC/温度采样点** 排序取中值时，大招反而杀鸡用牛刀——**直接插入排序**无递归（零爆栈风险）、原地 `O(1)`、对小数组或近乎有序数据常数因子极小，甚至连 C++ STL 的 `std::sort`（Introsort）在切到小区间 `< 16` 时底层也是直接切回插入排序的！"
    },
    {
      "id": "v2-alg-srt-2",
      "category": "数据结构与嵌入式算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "传感器滤波",
        "中值滤波",
        "滑动平均",
        "一阶低通"
      ],
      "question": "在你的 STM32F103 环境监测系统或 ADC 采集中，现场既有偶发的高压静电**单点尖峰脉冲干扰**（例如正常 25℃ 突然冒出一个 199℃ 坏点），又有持续微小的**随机高频白噪声**。最经典、效果最好的轻量软件滤波组合是？",
      "options": [
        {
          "key": "A",
          "text": "仅使用普通滑动算术平均滤波即可，因为多点求均值在数学上能完全免疫 199℃ 单个极大野值带来的偏移影响"
        },
        {
          "key": "B",
          "text": "中值滤波 + 滑动平均/一阶低通：先取奇数点中值（或去极值）切掉 199℃ 尖峰毛刺，再平滑高频白噪声"
        },
        {
          "key": "C",
          "text": "在采样窗口内直接取最大值作为最终温度输出，既可滤除负向抖动又能有效抑制高压静电引发的正向脉冲干扰"
        },
        {
          "key": "D",
          "text": "仅使用一阶数字高通滤波器，完整保留快速跳变的脉冲边缘特征并衰减缓变的直流环境温度分量"
        }
      ],
      "answer": "B",
      "explanation": "传感器应用开发高频必问！① **算术平均 / 滑动平均 / 一阶低通 `y[n] = α·x[n] + (1-α)·y[n-1]`**：对高频高斯白噪声平滑效果极好，但遇到一个 199℃ 脉冲野值会被拖偏几十度（A 错）；② **中值滤波**（或中位值平均滤波——采 N 个点去掉 1 个最大值和 1 个最小值再求平均）：专克突发尖峰脉冲毛刺，199℃ 野值直接被踢出局！两者一前一后组合，代码不到 20 行、零浮点（一阶低通 `α` 可取 `1/4`、`1/8` 直接用右移替代！），现场稳得一批！"
    },
    {
      "id": "v2-alg-stq-1",
      "category": "数据结构与嵌入式算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "栈",
        "队列",
        "均摊复杂度",
        "数据结构"
      ],
      "question": "用两个栈（输入栈 `in_stk` 和输出栈 `out_stk`）模拟一个先进先出（FIFO）队列：入队直接压入 `in_stk`；出队时若 `out_stk` 非空直接弹出，若 `out_stk` 为空则把 `in_stk` 全部元素依次弹出压入 `out_stk` 再弹出栈顶。该实现的**单次出队均摊时间复杂度**是？",
      "options": [
        {
          "key": "A",
          "text": "`O(1)`：虽偶发倒栈单次最坏 `O(n)`，但每元素至多经历 1 次入、1 次倒、1 次出，均摊为常数次"
        },
        {
          "key": "B",
          "text": "`O(n)`：因为每次执行出队操作都必须把 `in_stk` 与 `out_stk` 里的全部元素来回倒腾两遍以维持顺序"
        },
        {
          "key": "C",
          "text": "`O(log n)`：因为每次 `out_stk` 为空触发倒栈时，只需将 `in_stk` 中一半的元素折半迁移过去即可"
        },
        {
          "key": "D",
          "text": "`O(n^2)`：因为栈严格遵循 LIFO 语义，两个栈协同不仅无法保证 FIFO，反而需要嵌套扫描重排元素"
        }
      ],
      "answer": "A",
      "explanation": "注意区分“最坏单次复杂度 `O(n)`”和“均摊复杂度 `O(1)`”——关键前提是**只有当 `out_stk` 彻底空了才把 `in_stk` 一次性全倒过去**（绝不能 `out_stk` 还有元素就乱倒，否则顺序就乱了！）。这样每个元素一生最多被搬运 3 次，均摊绝对 `O(1)`！（推演一次：进 `in_stk` 1 次、倒进 `out_stk` 1 次、从 `out_stk` 弹出 1 次，总操作数 `<= 3n`，除以 `n` 得均摊 `O(1)`！）"
    },
    {
      "id": "v2-alg-hsh-1",
      "category": "数据结构与嵌入式算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "哈希表",
        "哈希冲突",
        "时间复杂度"
      ],
      "question": "关于 **哈希表（Hash Table）** 的冲突解决策略与查找时间复杂度，下列说法完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "只要构造出足够复杂的加密级哈希函数，把无限多的键映射到有限容量数组时即可彻底消除所有哈希冲突"
        },
        {
          "key": "B",
          "text": "哈希表内部桶元素默认严格按 Key 升序排列，因此在工程中非常适合执行 `O(log n)` 范围区间查询"
        },
        {
          "key": "C",
          "text": "开放寻址法删除键时直接把目标槽位清回“空”即可，绝不会打断后续因冲突顺延存放的其他键的探测链"
        },
        {
          "key": "D",
          "text": "常用拉链法与开放寻址法解决冲突；负载因子合理时查找平均 `O(1)`，极端全冲突时最坏退化为 `O(n)`"
        }
      ],
      "answer": "D",
      "explanation": "三处细节一网打尽：① 由鸽巢原理，有限桶存大量键必然有冲突（A 错）；② 哈希表是**无序**的，要做有序遍历或范围查（如 `lower_bound`）得用红黑树/B+ 树（B 错）；③ **C 选项是个极精巧的隐藏考点**：开放寻址法（线性探测）删除一个元素时，如果直接把槽位设为空，会截断后面因它冲突而被挤到后面的元素的探测链导致“明明存在却查不到”，必须填入特殊**墓碑标记（Tombstone / DELETED）**！"
    },
    {
      "id": "v2-alg-tre-1",
      "category": "数据结构与嵌入式算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "二叉树",
        "非递归遍历",
        "栈溢出",
        "嵌入式算法"
      ],
      "question": "在栈空间极小（如仅 2KB）的嵌入式环境中处理深度可能达几百层的树形菜单/JSON AST 节点时，为什么工程上常把 **递归前序/中序遍历** 改写为 **显式栈迭代遍历**（层序遍历则用队列）？",
      "options": [
        {
          "key": "A",
          "text": "按数据结构对应原则，树的层序遍历（BFS）也必须用栈实现，而前序深度遍历（DFS）则必须借助队列实现"
        },
        {
          "key": "B",
          "text": "递归每层压入完整栈帧，深树极易爆栈触发 HardFault；显式数组栈只存轻量节点指针且可精准限深"
        },
        {
          "key": "C",
          "text": "因为嵌入式 C 编译器（如 `arm-none-eabi-gcc`）在语法层面禁止函数直接调用自身，递归代码无法通过编译"
        },
        {
          "key": "D",
          "text": "因为递归方式遍历二叉树的时间复杂度高达指数级 `O(2^n)`，而改用显式栈迭代后能把复杂度降至 `O(log n)`"
        }
      ],
      "answer": "B",
      "explanation": "记住嵌入式防爆栈铁律：**递归深度不可控时（比如外部传来的嵌套 JSON 或退化成斜树的 BST），必须限制最大递归深度或改用显式栈迭代**！另外顺手记稳：**DFS（前/中/后序遍历）配栈（Stack）**，**BFS（层序遍历）配队列（Queue）**（A 刚好说反），时间复杂度全都是每个节点访问一次 `O(n)`！"
    },
    {
      "id": "v2-cpp-vtb-1",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "虚函数",
        "虚表",
        "多态",
        "内存布局"
      ],
      "question": "在 32 位嵌入式 C++ 平台上，定义一个含虚函数的传感器基类：\n```cpp\nclass Sensor {\npublic:\n    virtual int read() = 0;\n    virtual void reset() {}\nprivate:\n    uint32_t addr;\n};\n```\n关于 `sizeof(Sensor)` 以及虚函数表（vtable）与虚表指针（vptr）的底层存放位置，完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`sizeof(Sensor)` 为 12 字节，因类声明了 2 个虚函数，每个对象实例都会额外内嵌 2 个 4 字节函数指针"
        },
        {
          "key": "B",
          "text": "每个对象实例构造时都会在堆区单独复制一整张完整的 `vtable`，因此对象数量越多虚表占用的 RAM 成倍增长"
        },
        {
          "key": "C",
          "text": "`sizeof(Sensor)` 为 4 字节，因为虚表 `vtable` 与虚表指针 `vptr` 均存放在全局静态区，完全不占对象内存"
        },
        {
          "key": "D",
          "text": "`sizeof(Sensor)` 为 8 字节（`vptr` + `addr`）；类共享一份只读 `vtable`，每对象含 1 个 `vptr`"
        }
      ],
      "answer": "D",
      "explanation": "把 C++ 运行时多态拆解成你最熟悉的 C 语言底层结构就瞬间祛魅了：**虚表（vtable）本质就是编译器自动帮你生成的一张 `static const` 函数指针数组（只占一份 Flash/rodata！）**，而对象开头隐藏的 **`vptr`** 就是指向这张表的唯一一个指针（不管类里有 1 个还是 20 个虚函数，单继承下对象里都只多这 **1 个** `vptr`，32 位下固定 +4 字节！）。所以 `4 (vptr) + 4 (addr) = 8` 字节！当通过基类指针 `Sensor *s` 调 `s->read()` 时，CPU 多做一次间接寻址：`s->vptr[0](s)`，精准跳到 `Aht20::read()` 或 `Bh1750::read()`！"
    },
    {
      "id": "v2-cpp-vtb-2",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "虚函数",
        "多态条件",
        "静态绑定",
        "动态绑定"
      ],
      "question": "在 C++ 中实现运行时多态（动态绑定），必须同时满足哪三个必要条件？下列哪种写法会退化为编译期静态绑定（无法多态）？",
      "options": [
        {
          "key": "A",
          "text": "需满足继承、基类 `virtual` 且派生重写、通过基类指针或引用调用；按基类值传递会发生对象切片退化为静态绑定"
        },
        {
          "key": "B",
          "text": "C++ 运行时多态仅对堆上通过 `new` 动态分配的派生对象生效，栈上局部对象经基类引用调用绝不会触发多态"
        },
        {
          "key": "C",
          "text": "必须先将基类构造函数声明为 `virtual` 虚函数初始化虚表，否则通过基类指针调用任何普通虚函数都无法多态"
        },
        {
          "key": "D",
          "text": "只要派生类定义了与基类同名的成员函数，即便基类未写 `virtual` 且按基类对象值传递，也能在运行期触发多态"
        }
      ],
      "answer": "A",
      "explanation": "记住**对象切片（Object Slicing）**坑：如果函数形参写成 `void sample(Sensor s)`（按值传基类对象！），把派生类 `Aht20` 传进去时，编译器只会把基类子对象拷贝构造给局部 `Sensor s`，`s` 的 `vptr` 被改写指回 `Sensor` 的虚表，派生类特有成员和重写方法全被切掉了！必须传 **`Sensor &s`** 或 **`Sensor *s`**！顺便注意 **C 错**：构造函数**绝不能**声明为 `virtual`（对象还没构造完，`vptr` 都还没初始化好，哪来的虚表可查！）；B 错在栈上局部派生对象传给基类引用/指针完全支持多态（零 `new` 开销，非常适合嵌入式 C++！）。"
    },
    {
      "id": "v2-cpp-vtb-3",
      "category": "C++核心（嵌软视角）",
      "type": "multiple",
      "difficulty": 2,
      "tags": [
        "虚函数",
        "限制条件",
        "构造函数",
        "静态函数"
      ],
      "question": "200 页 PDF《面向对象篇》第 7 题高频原题：在 C++ 中，下列哪些函数**不能**声明为虚函数（`virtual`）？（多选）",
      "options": [
        {
          "key": "A",
          "text": "类的析构函数（Destructor）"
        },
        {
          "key": "B",
          "text": "类的构造函数（Constructor）"
        },
        {
          "key": "C",
          "text": "非成员的普通全局函数和友元函数（`friend`）"
        },
        {
          "key": "D",
          "text": "类的静态成员函数（`static` member function）"
        }
      ],
      "answer": [
        "B",
        "C",
        "D"
      ],
      "explanation": "逐个讲清背后铁律，不用死记硬背：\n- **构造函数（B 不能）**：`vptr` 是在构造函数里才初始化好的，构造还没开始哪来的 `vptr` 查虚表？\n- **静态成员函数（D 不能）**：`static` 函数属于整个类而不属于具体对象，根本没有 `this` 指针，自然摸不到对象里的 `vptr`！\n- **普通函数 / 友元函数（C 不能）**：压根不是类成员函数，无法被继承重写！\n- **析构函数（A 不仅能，基类还强烈应该声明为 `virtual`！）**；另外提一句：函数模板成员也不能为虚函数（编译器无法在编译期确定虚表到底要留多少个槽位）。"
    },
    {
      "id": "v2-cpp-dtor-1",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "虚析构函数",
        "内存泄漏",
        "多态",
        "基类"
      ],
      "question": "200 页 PDF《函数篇》第 3~4 题核心连问：为什么作为多态基类的**析构函数必须声明为 `virtual`**？而为什么 C++ 又不把所有普通类的默认析构函数全自动设成 `virtual`？",
      "options": [
        {
          "key": "A",
          "text": "只要派生类自己将析构函数显式标为 `virtual`，即便基类析构非虚，执行 `delete base_ptr` 也能完整调到派生析构"
        },
        {
          "key": "B",
          "text": "若基类未将析构函数声明为 `virtual`，编译器将禁止通过 `new` 关键字在堆区创建任何该基类的派生类对象实例"
        },
        {
          "key": "C",
          "text": "基类析构非虚时 `delete` 基类指针会跳过派生类析构致资源泄漏；默认非虚遵循零开销原则，免给普通类加 `vptr`"
        },
        {
          "key": "D",
          "text": "默认非虚是因为虚析构会反转析构次序，先调用基类析构再调用派生类析构，从而破坏派生类成员的正常清理顺序"
        }
      ],
      "answer": "C",
      "explanation": "这两问合在一起最显功底！第一问：`Base *p = new Derived(); delete p;` 时，如果 `~Base()` 不是虚函数，编译器静态绑定只调 `~Base()`，`Derived` 里打开的文件句柄、申请的缓冲、持有的锁全漏掉！把 `~Base()` 标成 `virtual` 后，先动态派发执行 `~Derived()`，再自动往上执行 `~Base()`，清理严丝合缝！第二问：嵌入式里像 `struct Point { int x, y; };` 这种纯数据小类压根不做多态基类，要是 C++ 默认全给它塞一个 `vptr`，数组体积瞬间凭空膨胀 50%，违背 C++ “不为不用的特性买单（Zero-Overhead）”哲学！"
    },
    {
      "id": "v2-cpp-dtor-2",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "构造顺序",
        "析构顺序",
        "继承",
        "代码推演"
      ],
      "question": "类 `Derived` 公有继承自 `Base`，且 `Derived` 内部含有一个成员变量 `Member m;`。当在栈上创建一个 `Derived d;` 对象直至离开作用域销毁，构造与析构函数的执行顺序分别是？",
      "options": [
        {
          "key": "A",
          "text": "构造顺序：`Base → Derived → Member`；析构顺序：`~Member → ~Derived → ~Base`"
        },
        {
          "key": "B",
          "text": "构造顺序：`Base → Member → Derived`；析构顺序：`~Derived → ~Member → ~Base`"
        },
        {
          "key": "C",
          "text": "构造顺序：`Derived → Member → Base`；析构顺序：`~Base → ~Member → ~Derived`"
        },
        {
          "key": "D",
          "text": "构造顺序：`Member → Base → Derived`；析构顺序：`~Derived → ~Base → ~Member`"
        }
      ],
      "answer": "B",
      "explanation": "盖房子口诀一秒记死：**盖房先打地基（基类 `Base`）→ 再砌屋里砖瓦（按成员变量在类里的**声明顺序**构造 `Member`，注意跟初始化列表书写顺序无关！）→ 最后粉刷主体（`Derived` 构造体）**；拆房子严格完全逆序：**先拆主体 `~Derived` → 再拆成员 `~Member` → 最后刨地基 `~Base`**！顺带提醒：切忌在基类构造或析构函数里调用虚函数——此时派生类要么还没建好要么已经拆了，虚调用不会落到派生类版本上！"
    },
    {
      "id": "v2-cpp-dtor-3",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "默认成员函数",
        "析构函数",
        "Rule of Three",
        "C++11"
      ],
      "question": "200 页 PDF《函数篇》第 9~10 题：如果一个 C++ 类你**只手动定义了析构函数**（未定义任何构造函数、拷贝构造或移动构造），编译器还会自动生成哪些默认函数？在 C++11 中对移动语义有什么影响？",
      "options": [
        {
          "key": "A",
          "text": "只要手动定义了析构函数，编译器便会同时抑制默认无参构造函数的生成，导致外部无法写出 `MyClass obj;`"
        },
        {
          "key": "B",
          "text": "编译器仍会自动生成全部 6 个默认特殊成员函数，并在拷贝构造里自动把类内裸指针指向的堆内存做深拷贝"
        },
        {
          "key": "C",
          "text": "仍生成默认构造、拷贝构造与拷贝赋值（拷贝生成已有废弃风险），但不再自动生成移动构造与移动赋值"
        },
        {
          "key": "D",
          "text": "只定义析构函数而不显式声明移动构造属于语法违例，C++11 编译器会直接报错强制要求补全移动操作"
        }
      ],
      "answer": "C",
      "explanation": "理清 C++ 特殊成员函数生成规则（6 兄弟：默认构造、析构、拷贝构造、拷贝赋值、移动构造、移动赋值）：① 只有当你手写了任意**构造函数**时，编译器才不再生成默认无参构造；只写析构不影响默认无参构造（故 A 错）；② 只要你手写了析构/拷贝构造/拷贝赋值其中之一，说明类里大概率管着裸资源，C++11 就会**抑制自动生成移动构造和移动赋值**（回退走拷贝），并由此引出工程铁律 **Rule of Three / Five / Zero**（要么全交给智能指针实现 Rule of Zero 一个不写，要么亲手管全套！）。"
    },
    {
      "id": "v2-cpp-cpy-1",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "引用",
        "指针",
        "C++基础"
      ],
      "question": "200 页 PDF《指针与数组篇》第 25 题：关于 C++ 中 **引用（Reference, `int &r`）** 与 **指针（Pointer, `int *p`）** 的核心语义差异，下列说法完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "引用作为纯编译期符号别名在底层汇编上绝对不占任何内存或寄存器，而指针作为实体变量必须占用 4 或 8 字节"
        },
        {
          "key": "B",
          "text": "引用在初始化绑定后仍可在运行期通过普通赋值语句 `r = b;` 动态修改其绑定关系，使其转而指向另一个变量 `b`"
        },
        {
          "key": "C",
          "text": "引用须初始化、非空且不可改绑，`sizeof(ref)` 为目标大小；指针可空可改指，`sizeof(ptr)` 为指针宽度"
        },
        {
          "key": "D",
          "text": "C++ 既支持多级引用 `int &&r`（即指向引用的二级引用），也允许直接定义存放多个引用的数组 `int &arr[4]`"
        }
      ],
      "answer": "C",
      "explanation": "把 3 个最容易答滑坡的坑一次点破：① **A 错**：引用在语法层面是对象的“别名”，但在编译器底层实现（如作为函数形参或类成员）通常就是靠一个 **`T * const` 常量指针** 实现的，同样占指针空间！② **D 错**：C++ **没有引用的数组**，`int &&r` 也不是二级引用而是 C++11 的**右值引用**！③ **B 错**：`r = b;` 只是把 `b` 的值赋给了 `r` 原本绑定的那个对象，绝不会改绑！"
    },
    {
      "id": "v2-cpp-cpy-2",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "深拷贝",
        "浅拷贝",
        "Double Free",
        "析构函数"
      ],
      "question": "某 C++ 缓冲区类内部持有一个堆指针 `uint8_t *buf = new uint8_t[128]`，且在析构函数里 `delete[] buf;`。程序员忘了自定义拷贝构造函数，随后执行了 `Buffer b2 = b1;`。两个对象离开作用域时为什么必然触发崩溃？",
      "options": [
        {
          "key": "A",
          "text": "默认拷贝构造仅按 `sizeof(void*)` 复制堆缓冲前 4 字节内容，剩余 124 字节未拷贝导致析构回收时堆元数据越界"
        },
        {
          "key": "B",
          "text": "C++ 语法严格禁止对含原始指针成员的类执行拷贝初始化 `Buffer b2 = b1;`，编译器会在语义检查阶段直接报错拦截"
        },
        {
          "key": "C",
          "text": "默认拷贝构造在转移指针地址后会自动把原对象 `b1.buf` 置为 `nullptr`，导致 `b1` 离开作用域析构时触发空指针崩溃"
        },
        {
          "key": "D",
          "text": "默认拷贝构造仅做浅拷贝（直接复制指针值），致 `b1.buf` 与 `b2.buf` 同指一块堆内存，析构时两次 `delete[]` 崩溃"
        }
      ],
      "answer": "D",
      "explanation": "浅拷贝引发 Double Free 是 C++ 笔面试第一经典坑！当类自己管理堆内存、文件句柄或外设锁时，三选一彻底解决：① 自己手写**深拷贝**构造和拷贝赋值（另开一块 128B 堆内存并 `memcpy` 内容，拷贝赋值别忘先判自赋值 `if (this == &other) return *this;`！）；② 如果缓冲区本就不该被复制，直接 `= delete` 禁掉拷贝只留移动语义；③ 现代 C++ 最佳解——直接把裸指针换成 **`std::vector<uint8_t>` 或 `std::unique_ptr<uint8_t[]>`**，零手写析构与拷贝（Rule of Zero）！"
    },
    {
      "id": "v2-cpp-cpy-3",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "拷贝构造函数",
        "引用传参",
        "无限递归"
      ],
      "question": "为什么 C++ 拷贝构造函数的形参**必须写成常量引用 `MyClass(const MyClass &other)`**，而严禁按值传递写成 `MyClass(MyClass other)`？",
      "options": [
        {
          "key": "A",
          "text": "若按值传参 `other`，调用拷贝构造准备实参副本时又需再调拷贝构造，造成无限递归（编译期直接报错）"
        },
        {
          "key": "B",
          "text": "因为 C++ 语法规范统一禁止任何普通成员函数按值传递自定义类对象作为形参，必须全部改用引用传参"
        },
        {
          "key": "C",
          "text": "若拷贝构造形参省略引用符号 `&`，编译器会因签名冲突自动将其识别为转换析构函数并跳过对象初始化流程"
        },
        {
          "key": "D",
          "text": "形参加上 `const` 修饰的核心目的是提示链接器将该类对象放进只读 Flash `.rodata` 段，从而节省运行期 RAM"
        }
      ],
      "answer": "A",
      "explanation": "逻辑闭环一针见血：按值传参的机制本身就是“调用拷贝构造函数构造形参副本”——如果拷贝构造函数自己都按值传参，那调它之前得先调它自己，陷入无穷套娃死递归，所以 C++ 语法直接硬性禁止！而加上 `const` 则同时带来两大好处：① 承诺不改原对象；② 允许拷贝构造接收 `const` 对象和临时右值对象！"
    },
    {
      "id": "v2-cpp-smt-1",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "智能指针",
        "unique_ptr",
        "shared_ptr",
        "零开销"
      ],
      "question": "对比 C++11 的 **`std::unique_ptr`** 与 **`std::shared_ptr`**，在内存紧张、追求性能的嵌入式 C++ 开发中，为什么官方规范建议**默认优先使用 `std::unique_ptr`**，只在确实需要多处共享所有权时才用 `shared_ptr`？",
      "options": [
        {
          "key": "A",
          "text": "`unique_ptr` 独占所有权（仅支持 `move`），与裸指针等大零开销；`shared_ptr` 占双指针且需控块与原子引用计数"
        },
        {
          "key": "B",
          "text": "`shared_ptr` 仅负责统计强引用次数而不会在作用域结束时自动释放堆内存，仍需程序员在计数归零时手动 `delete`"
        },
        {
          "key": "C",
          "text": "`unique_ptr` 仅支持管理单个基础类型或对象，语法层面不支持数组特化版本 `unique_ptr<uint8_t[]>`"
        },
        {
          "key": "D",
          "text": "`unique_ptr` 允许通过普通拷贝构造让多个智能指针共享同一份堆对象，且比 `shared_ptr` 更具多态灵活性"
        }
      ],
      "answer": "A",
      "explanation": "掌握 RAII（资源获取即初始化）与智能指针选型，写出既零泄漏又零开销的现代嵌入式 C++：`std::unique_ptr<T>`（默认删除器下）编译出来机器码和裸指针 **100% 一模一样大、一样快**，却能在任何 `return`/异常分支自动 `delete` 彻底杜绝忘记释放！而 `std::shared_ptr<T>` 内部存着“对象指针 + 控制块指针”（2 倍大小），每次拷贝/析构都要执行多核原子引用计数递增递减，所以能独占就绝不共享！"
    },
    {
      "id": "v2-cpp-smt-2",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "shared_ptr",
        "weak_ptr",
        "循环引用",
        "内存泄漏"
      ],
      "question": "200 页 PDF《指针篇》第 15 题：两个类对象 `Parent` 和 `Child` 互相用 **`std::shared_ptr`** 持有对方指针，当外部的局部智能指针离开作用域销毁后，这两个对象占用的堆内存却**永远不会被释放（内存泄漏）**！其成因与标准破解方法是？",
      "options": [
        {
          "key": "A",
          "text": "将 `Parent` 与 `Child` 内部的 `shared_ptr` 全部替换为 `unique_ptr` 并互相拷贝指向对方，即可安全消除内存泄漏"
        },
        {
          "key": "B",
          "text": "因为 `std::shared_ptr` 控制块存在计数器下溢缺陷，只要对象在生命周期内强引用计数超过 `1` 就无法自动触发析构"
        },
        {
          "key": "C",
          "text": "只需统一改用 `std::make_shared` 替代裸 `new` 构造双方对象，将对象与控制块合并分配后即可彻底解决循环引用泄漏"
        },
        {
          "key": "D",
          "text": "双方形成循环引用，离开作用域后强引用计数恒为 `1` 永不析构；将其中一方（如回指指针）改为 `weak_ptr` 即可破环"
        }
      ],
      "answer": "D",
      "explanation": "画两个圆圈互指一秒看懂：`Parent` 抓着 `Child` 不放、`Child` 抓着 `Parent` 不放，外部撒手后两者的强引用计数各自从 `2` 降成 `1`——谁都在等对方先死释放自己，结果两个都永远活在孤岛堆里泄漏！把回指指针换成 **`std::weak_ptr`**（只观察不拥有，不加 `use_count`），外部一撒手 `Parent` 计数归 0 顺利析构 → 顺手放开 `Child` → `Child` 计数归 0 跟着析构！访问 `weak_ptr` 时记得调用 `if (auto sp = wp.lock())` 临时提升为强指针再安全使用！"
    },
    {
      "id": "v2-cpp-smt-3",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "shared_ptr",
        "线程安全",
        "控制块",
        "裸指针陷阱"
      ],
      "question": "关于 `std::shared_ptr` 的多线程安全边界以及初始化禁忌，下列说法完全准确的是？",
      "options": [
        {
          "key": "A",
          "text": "可将同一裸指针 `Device *raw` 分别传入 `shared_ptr p1(raw)` 与 `p2(raw)`，底层会自动识别同地址并合并共享同一控制块"
        },
        {
          "key": "B",
          "text": "只要使用 `shared_ptr<Device>` 托管外设驱动对象，多线程并发读写 `Device` 内部成员变量时即自动保证 100% 线程安全"
        },
        {
          "key": "C",
          "text": "`shared_ptr` 的控制块引用计数采用非原子普通整数递增，连多线程各自拷贝指向同一对象的独立副本也会将计数算乱"
        },
        {
          "key": "D",
          "text": "控制块引用计数增减线程安全，但并发改同一 `shared_ptr` 或所指对象仍须加锁；且禁由同一裸指针构造两个独立 `shared_ptr`"
        }
      ],
      "answer": "D",
      "explanation": "这两大细节是中高级 C++ 面试必考拉分项：① **线程安全边界**：拷贝各自独立的 `shared_ptr` 副本（同指一对象）操作的是原子的控制块计数，安全；但两个线程同时改写**同一个 `shared_ptr` 变量**（如一个重置、一个读）或同时读写里面业务对象的字段，必须加锁！② **同裸指针双控块必崩（A 错）**：`p1(raw)` 和 `p2(raw)` 会各自新建两份互不知情的控制块（计数都是 1），析构时对 `raw` 连 `delete` 两次当场崩溃！始终优先用 **`std::make_shared<T>(...)`** 一步到位（既安全又把对象和控制块合成一次内存分配，Cache 更友好！）。"
    },
    {
      "id": "v2-cpp-new-1",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "new/delete",
        "malloc/free",
        "构造析构"
      ],
      "question": "200 页 PDF《关键字篇》第 19 题：对比 C++ 的 **`new / delete`** 与 C 的 **`malloc / free`**，下列哪一项概括了最核心的差异？",
      "options": [
        {
          "key": "A",
          "text": "经 `new` 申请的非平凡类对象可直接用 `free()` 释放，因两者底层共享同一堆管理器，`free()` 也会顺带触发类析构函数"
        },
        {
          "key": "B",
          "text": "`malloc()` 会根据左值指针类型自动推导字节数并调用类默认构造函数，而 `new` 仅负责分配未初始化的原始堆内存"
        },
        {
          "key": "C",
          "text": "`new/delete` 是运算符，返回强类型并调构造/析构；`malloc/free` 是库函数，只分配释放裸字节返回 `void*`"
        },
        {
          "key": "D",
          "text": "`new` 运算符默认优先在当前线程栈帧上分配局部对象，只有调用 C 库函数 `malloc()` 才能真正在进程堆区动态申请内存"
        }
      ],
      "answer": "C",
      "explanation": "记牢成对配对铁律：**`malloc` 配 `free`、`new` 配 `delete`、`new[]` 配 `delete[]`**，严禁混搭（混搭属 UB，而且对非平凡类用 `free` 会彻底漏调析构函数造成内部资源泄漏！）。另外提一句嵌入式 C++ 极实用的技巧：很多单片机工程关闭了异常（`-fno-exceptions`），此时可用不抛异常版 **`new (std::nothrow) T()`**（失败返回 `nullptr`），或者用 **Placement New** `new (static_buf) MyObj()` 在静态预分配内存池上原地构造对象，既享受 C++ 构造函数封装又做到 0 动态堆分配！"
    },
    {
      "id": "v2-cpp-new-2",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "new[]",
        "delete[]",
        "Placement New",
        "内存管理"
      ],
      "question": "在无动态堆（禁 `malloc/new`）的嵌入式 C++ 固件里，想在预先静态定义好的一块对齐字节数组 `alignas(MyDriver) uint8_t s_buf[sizeof(MyDriver)];` 上，在运行期手动触发 `MyDriver` 的构造函数初始化对象，最标准的 C++ 语法是？",
      "options": [
        {
          "key": "A",
          "text": "用 `memset(s_buf, 0, sizeof(s_buf))` 清零静态缓冲区即可等价完成虚表指针 `vptr` 及全部类成员变量的默认构造初始化"
        },
        {
          "key": "B",
          "text": "只能使用常规 `new MyDriver(arg)` 从动态堆区申请对象，C++ 语法不支持在用户预先指定的静态缓冲区地址上原地构造对象"
        },
        {
          "key": "C",
          "text": "直接执行强转 `MyDriver *drv = (MyDriver *)s_buf;` 后，编译器在解引用该指针时会自动补调 `MyDriver` 的构造函数"
        },
        {
          "key": "D",
          "text": "定位 new：`auto *drv = new (s_buf) MyDriver(arg);`，销毁时显式调 `drv->~MyDriver();`"
        }
      ],
      "answer": "D",
      "explanation": "这就是嵌入式 C++ 工程师的高阶杀手锏——**Placement New（定位 new）**！既完全不碰动态堆（零碎片、确定性内存，完美适配 STM32/FreeRTOS！），又能精准控制对象何时在静态内存池里构造与析构（尤其注意如果类含虚函数，绝不能用 B/D 那样 `memset` 或强转跳过构造，否则对象里的 `vptr` 是全 0，一调虚函数当场 HardFault！）。"
    },
    {
      "id": "v2-cpp-vec-1",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "vector",
        "扩容机制",
        "迭代器失效",
        "STL"
      ],
      "question": "200 页 PDF《面向对象篇》第 8、10 题：关于 C++ **`std::vector`** 的底层实现与 `push_back()` 触发扩容时发生的事情，完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`std::vector` 底层基于分段双向链表实现，各元素在物理内存中离散存储，扩容只需挂接新节点不会引发数据搬移"
        },
        {
          "key": "B",
          "text": "扩容时总是直接在原堆块尾部原地向后线性延伸扩展容量，因此原有元素的地址指针、引用与迭代器始终保持有效"
        },
        {
          "key": "C",
          "text": "每次 `push_back()` 触及容量上限时仅将底层容量精确加 1 以杜绝内存冗余，并借此保证均摊插入复杂度严格为 `O(1)`"
        },
        {
          "key": "D",
          "text": "底层为连续动态数组；扩容时按倍率（1.5/2 倍）另开新内存、移动或拷贝元素并释放旧空间，原指针引用迭代器全失效"
        }
      ],
      "answer": "D",
      "explanation": "记牢为什么扩容必须按**几何倍数（1.5× / 2×）**而不是每次线性加固定常数（C 错）：如果每次容量只加 10，插入 `n` 个元素拷贝总次数是 `O(n^2)`，均摊每次插入退化到 `O(n)`；按 2 倍扩容拷贝总次数收敛于 `2n`，才得以保证 `push_back()` 的**均摊时间复杂度为 `O(1)`**！同时因为搬家换了新地址，原来保存的 `&vec[0]` 或迭代器立刻变成悬空野指针！"
    },
    {
      "id": "v2-cpp-vec-2",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "vector",
        "迭代器失效",
        "erase",
        "代码排错"
      ],
      "question": "遍历 `std::vector<int> v` 并删除其中所有值为 `0` 的元素时，下面哪种写法是唯一安全无迭代器失效未定义行为的？",
      "options": [
        {
          "key": "A",
          "text": "`for (auto it = v.begin(); it != v.end(); ) { if (*it == 0) it = v.erase(it); else ++it; }`（接住返回值）"
        },
        {
          "key": "B",
          "text": "`for (auto it = v.begin(); it != v.end(); ++it) { if (*it == 0) v.erase(it--); }`（因 `erase` 不令当前及后续失效）"
        },
        {
          "key": "C",
          "text": "`for (auto &x : v) { if (x == 0) v.erase(&x); }`（在范围 `for` 遍历期间直接把元素指针传给 `erase` 删除）"
        },
        {
          "key": "D",
          "text": "`for (auto it = v.begin(); it != v.end(); ++it) { if (*it == 0) v.erase(it); }`（忽略返回值并在循环头继续 `++it`）"
        }
      ],
      "answer": "A",
      "explanation": "STL 面试必写代码！`vector::erase(it)` 会把 `it` 后面的元素全部往前挪，导致 `it` 及它后面的所有迭代器统统失效——如果像 D 那样删完不接返回值还硬执行 `++it`，直接触发未定义行为（不仅可能崩溃，还会漏删连续两个相邻的 `0`！）。正确写法有两种：① 接住 `it = v.erase(it);`，仅在不删时 `++it`；② 更高效 `O(n)` 的惯用法 **Erase-Remove Idiom**：`v.erase(std::remove(v.begin(), v.end(), 0), v.end());`（避免每次删都搬一次后面全部元素退化成 `O(n^2)`！）。"
    },
    {
      "id": "v2-cpp-cnt-1",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "vector",
        "resize",
        "reserve",
        "性能优化"
      ],
      "question": "200 页 PDF《面向对象篇》第 21 题：对比 `std::vector` 的 **`reserve(100)`** 与 **`resize(100)`**，下列判断完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`resize(100)` 仅负责扩展 `capacity()` 而不改变有效元素数 `size()`，只有调用 `reserve(100)` 才会增加 `size()`"
        },
        {
          "key": "B",
          "text": "调用 `v.clear()` 或 `v.resize(0)` 清空元素时，`vector` 会同步把底层已分配的全部堆内存 `capacity` 归还操作系统"
        },
        {
          "key": "C",
          "text": "`reserve(100)` 只预留容量不改 `size` 不构造；`resize(100)` 改 `size` 为 100 并默认构造填充元素"
        },
        {
          "key": "D",
          "text": "调用 `reserve(100)` 预留底层空间后，容器内部元素即已就绪，可立即合法通过 `v[50] = 7;` 读写第 50 号元素"
        }
      ],
      "answer": "C",
      "explanation": "两条实战高频踩坑必记：① **`reserve(100)` 之后 `v.size()` 依然是 `0`**，此时直接写 `v[50] = 7` 是**越界未定义行为**（D 错），正确用法是 `reserve(100)` 之后配合 `push_back`/`emplace_back` 彻底免掉反复扩容搬家！② **`clear()` 只析构元素把 `size` 归 0，绝不缩减 `capacity`（B 错）**——如果想真把多余内存释放掉，需调用 `v.shrink_to_fit()`（或经典 `std::vector<T>().swap(v);`）！"
    },
    {
      "id": "v2-cpp-cnt-2",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "vector",
        "list",
        "STL选型",
        "迭代器"
      ],
      "question": "对比 `std::vector`（动态数组）与 `std::list`（双向链表），关于两者内存特征、随机访问与删除后迭代器失效规则的差异，准确的是？",
      "options": [
        {
          "key": "A",
          "text": "`std::list` 与 `vector` 一样支持通过 `l[5]` 实现 `O(1)` 下标随机访问，且节点在物理堆内存中按连续页紧密排列"
        },
        {
          "key": "B",
          "text": "`std::list` 在尾部或中间插入新节点时，会像 `vector` 一样触发整体扩容搬家，导致原有全部指针与迭代器同时失效"
        },
        {
          "key": "C",
          "text": "在 `vector` 头部频繁执行插入与删除操作的时间复杂度同样为 `O(1)`，因此在双端队列场景下比 `list` 和 `deque` 更高效"
        },
        {
          "key": "D",
          "text": "`vector` 连续内存、`O(1)` 下标访问但插删易失效迭代器；`list` 离散不支持下标，插删 `O(1)` 且仅失效被删节点"
        }
      ],
      "answer": "D",
      "explanation": "记住 STL 序列容器选型三剑客：① **90% 场景无脑首选 `std::vector`**（连续内存 Cache 极友好、尾插均摊 `O(1)`）；② 需要**头尾双端 `O(1)` 插删**选 **`std::deque`**；③ 需要频繁在已知位置中间插删且要求其他元素指针/迭代器绝对不失效才选 **`std::list`**！"
    },
    {
      "id": "v2-cpp-map-1",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "map",
        "unordered_map",
        "红黑树",
        "哈希表"
      ],
      "question": "200 页 PDF《面向对象篇》第 19~20 题：对比 C++ STL 的 **`std::map`** 与 **`std::unordered_map`**，下列关于底层数据结构、有序性与查找复杂度的对比完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`map` 底层红黑树，键有序且增删查稳定 `O(log n)`；`unordered_map` 底层哈希表，无序、平均 `O(1)` 最坏 `O(n)`"
        },
        {
          "key": "B",
          "text": "`std::map` 底层采用开放寻址哈希表以保证平均 `O(1)` 查找，而 `unordered_map` 底层用红黑树维持按键升序排列"
        },
        {
          "key": "C",
          "text": "`std::map` 与 `std::set` 的底层数据结构截然不同，前者基于平衡树实现而后者底层是按插入顺序链接的单向链表"
        },
        {
          "key": "D",
          "text": "`unordered_map` 原生支持基于红黑树特性的 `lower_bound` 范围区间查询（如按时间戳检索），而 `map` 仅支持精确查"
        }
      ],
      "answer": "A",
      "explanation": "顺便记住一个 `map` / `unordered_map` 的高频编程坑：**不要用 `if (m[key] == 0)` 去判断 `key` 存不存在！** 因为 `operator[]` 一旦发现 `key` 不存在，会**静默给你插入一条 `{key, 默认值 0}` 的新记录**污染容器！判断存在与否必须用 **`m.find(key) != m.end()`**（或 C++20 `m.contains(key)`）！另外 `std::set` 底层同样是红黑树（只存 Key 不存 Value）。"
    },
    {
      "id": "v2-cpp-map-2",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "map",
        "operator[]",
        "find",
        "STL踩坑"
      ],
      "question": "已知 `std::map<std::string, int> cfg;` 初始为空，随后执行了一句判断 `if (cfg[\"baud\"] == 115200) { /* ... */ }`。执行完该 `if` 语句后，`cfg.size()` 等于多少？",
      "options": [
        {
          "key": "A",
          "text": "编译阶段直接报错拦截，C++ 禁止对尚未插入任何元素的空 `map` 使用 `[]` 访问"
        },
        {
          "key": "B",
          "text": "`1`（`operator[]` 找不到 `\"baud\"` 时会自动默认插入 `{\"baud\", 0}`）"
        },
        {
          "key": "C",
          "text": "运行期直接抛出 `std::out_of_range` 异常并终止进程，不会插入任何新节点"
        },
        {
          "key": "D",
          "text": "`0`（位于 `if` 条件内的 `operator[]` 属于只读查询，绝不会修改 `map` 元素数量）"
        }
      ],
      "answer": "B",
      "explanation": "现学现用把刚才的陷阱打透！`map::operator[]` 既充当读又充当写（所以连 `const std::map` 上都不能调 `[]`！），找不到键就直接默认构造插入一个 `{key, 0}`！想只读安全查询且不偷偷插入新键，请用 `cfg.find(\"baud\")` 或 `cfg.at(\"baud\")`（`at()` 找不到才抛 `std::out_of_range` 异常）。"
    },
    {
      "id": "v2-cpp-ovr-1",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "重载",
        "重写",
        "隐藏",
        "override"
      ],
      "question": "200 页 PDF《函数篇》第 6 题：精准区分 C++ 的 **重载（Overload）**、**重写/覆盖（Override）** 与 **隐藏（Hide/Redefine）**，下列说法完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "C++11 引入的 `override` 关键字能自动将基类原本的普通非虚函数升级为虚函数，并为其生成对应的虚表槽位"
        },
        {
          "key": "B",
          "text": "在 C++ 中只要两个同名函数的返回值类型不同，即使它们的形参列表完全一致，也构成合法的编译期函数重载"
        },
        {
          "key": "C",
          "text": "派生类只要定义了与基类同名的成员函数，无论基类是否带 `virtual` 以及形参是否一致，均自动构成运行时多态重写"
        },
        {
          "key": "D",
          "text": "重载同作用域同名异参（静态）；重写基派生同签且基类 `virtual`（动态）；隐藏为派生同名非重写遮蔽基类版本"
        }
      ],
      "answer": "D",
      "explanation": "抓住两个最高频坑：① **仅返回值不同绝不能构成重载（B 错）**，因为调用者可以忽略返回值 `foo(1);`，编译器根本分不清你要调哪一个！② 现代 C++ 写派生类重写虚函数时，**务必在函数末尾加上 `override` 关键字**——如果你不小心把参数类型少写了个 `const` 或拼错函数名导致没覆盖上基类虚函数（退化成了“隐藏”！），编译器直接硬报错救你一命（C++11 `override` 绝不会把非虚变成虚，只是让编译器替你核对是不是真重写上了，A 错）！"
    },
    {
      "id": "v2-cpp-ovr-2",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "函数重载",
        "Name Mangling",
        "链接符号"
      ],
      "question": "C 语言不允许两个同名函数共存，而 C++ 却完美支持同名函数重载（如 `void log(int)` 和 `void log(const char *)`）。编译器在底层编译链接层面是如何让链接器区分它们的？",
      "options": [
        {
          "key": "A",
          "text": "名字修饰（Name Mangling）：把函数名、作用域及参数类型编成唯一符号（如 `_Z3logi` 与 `_Z3logPKc`）"
        },
        {
          "key": "B",
          "text": "C++ 链接器在运行期动态解析实参类型分发调用，编译生成的目标文件中所有重载函数仍共用完全相同的符号名 `log`"
        },
        {
          "key": "C",
          "text": "编译器会自动把所有同名重载函数合并重写为一个带 `void *` 可变参数的巨型 C 风格函数，在入口处用 `switch` 分发"
        },
        {
          "key": "D",
          "text": "C++ 通过为每个源文件自动生成全局虚函数表 `vtable`，在运行期间接查表来分发同一作用域内的同名非虚重载函数"
        }
      ],
      "answer": "A",
      "explanation": "把 **Name Mangling（名字修饰）** 吃透，下一题的 **`extern \"C\"`** 就直接水到渠成了！GCC 编译 `void log(int)` 产出底层汇编符号 `_Z3logi`，编译 `void log(const char *)` 产出 `_Z3logPKc`，在链接器眼里它们本来就是两个截然不同的符号名！顺便也就再次秒懂为什么“仅返回值不同不能重载”——因为返回值类型通常不参与重载决议（也不作为唯一区分依据）。"
    },
    {
      "id": "v2-cpp-ini-1",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "初始化列表",
        "const成员",
        "引用成员",
        "构造函数"
      ],
      "question": "200 页 PDF《面向对象篇》第 25 题：在 C++ 构造函数中，有 **4 类成员** 必须放在**成员初始化列表（`: a(x), b(y)`）**里初始化，而**不能**在构造函数体 `{ ... }` 里赋值。这 4 类成员是？",
      "options": [
        {
          "key": "A",
          "text": "`static` 静态成员变量、普通 `int` 整型成员、普通裸指针成员以及外部声明的全局静态变量"
        },
        {
          "key": "B",
          "text": "`const` 常量成员、引用成员（`T &`）、无默认构造函数的类类型成员、无默认构造函数的基类"
        },
        {
          "key": "C",
          "text": "只需在构造函数体 `{ ... }` 内部对 `const` 与引用成员赋一次值，即可与成员初始化列表完全等价"
        },
        {
          "key": "D",
          "text": "成员的真实初始化顺序严格依照初始化列表冒号后的书写先后执行，与类内成员声明顺序毫无关系"
        }
      ],
      "answer": "B",
      "explanation": "为什么这 4 类必须走初始化列表？因为**进入构造函数花括号 `{` 之前，所有基类和成员变量就已经完成了“初始化”阶段**，函数体 `{}` 里面做的全部叫“**赋值**”！`const` 和引用生下来就必须初始化且之后不可赋值，没默认构造函数的类成员/基类在进 `{}` 前压根没法先默认构造！同时紧盯 **D 选项的高频坑**：成员真实初始化顺序**永远严格按类定义里成员变量的声明顺序**，和你在初始化列表里写的先后顺序无关——写反极易造成用未初始化成员去初始化另一个成员的隐蔽 UB！"
    },
    {
      "id": "v2-cpp-ini-2",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "初始化列表",
        "性能",
        "构造函数"
      ],
      "question": "对于一个普通的类类型成员变量（如 `std::string name;`），在构造函数里写成 `: name(s)`（初始化列表）相比在函数体里写 `{ name = s; }`，底层执行步骤有何性能差异？",
      "options": [
        {
          "key": "A",
          "text": "在构造函数体里对 `std::string` 执行赋值可以绕过堆内存动态分配，因此比成员初始化列表更节省 RAM"
        },
        {
          "key": "B",
          "text": "两种写法在底层生成的临时对象生命周期与成员函数调用次数完全一致，编译器下不存在任何性能差别"
        },
        {
          "key": "C",
          "text": "初始化列表直接调 1 次拷贝/移动构造；函数体赋值先隐式调 1 次默认构造，再调 1 次拷贝赋值，多一次开销"
        },
        {
          "key": "D",
          "text": "成员初始化列表仅适用于 `int/double` 等内置标量类型，类类型成员改放在函数体中赋值执行反而更快"
        }
      ],
      "answer": "C",
      "explanation": "一听就懂的对象构造效率常识：C++ 进入构造函数体 `{ ... }` 之前，编译器必须先把所有成员对象全部构造完毕。如果把赋值写在函数体里 `{ name = s; }`，底层会先调用一次 `std::string` 的默认构造函数造出一个空壳对象，紧接着再调用赋值运算符 `operator=` 把 `s` 拷进去覆盖掉——白白多跑一步；而写在初始化列表 `: name(s)` 里，直接调用一次拷贝/移动构造函数一步到位，在高频创建消息对象或驱动封装类时既简洁又零浪费！"
    },
    {
      "id": "v2-cpp-cls-1",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "class",
        "struct",
        "C与C++差异"
      ],
      "question": "200 页 PDF《关键字篇》第 7 题：在 C++ 中，对比 `struct` 与 `class` 两个关键字，两者在语法功能上的**唯一默认差异**是？",
      "options": [
        {
          "key": "A",
          "text": "C++ 中的 `struct` 与 C 语言完全相同，语法上严禁包含成员函数、构造函数、虚函数表以及类继承关系"
        },
        {
          "key": "B",
          "text": "`struct` 默认成员权限与继承方式均为 `public`，`class` 默认均为 `private`（二者皆支持构造、析构与多态）"
        },
        {
          "key": "C",
          "text": "`struct` 定义的对象默认只允许分配在当前函数栈帧上，而 `class` 定义的对象只能通过 `new` 在堆区动态分配"
        },
        {
          "key": "D",
          "text": "在泛型编程声明模板类型参数时，`struct` 与 `class/typename` 完全等价，可直接写作 `template<struct T>`"
        }
      ],
      "answer": "B",
      "explanation": "彻底区分 C 的 `struct` 和 C++ 的 `struct`：C 的 `struct` 不能放成员函数（只能放函数指针）也没有 `public/private` 和继承；而 **C++ 的 `struct` 和 `class` 能力几乎 100% 相同**，唯二小差别就是默认访问/继承权限（`public` vs `private`），以及声明模板类型参数只能写 `template<class T>` 或 `template<typename T>` 而不能写 `template<struct T>`（D 错）！"
    },
    {
      "id": "v2-cpp-stc-1",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "static成员",
        "类静态变量",
        "this指针"
      ],
      "question": "200 页 PDF《关键字篇》第 15 题：关于 C++ 类中的 **`static` 静态成员变量** 和 **`static` 静态成员函数**，下列描述完全正确的是？",
      "options": [
        {
          "key": "A",
          "text": "每个对象实例在构造时都会各自复制一份独立的静态成员变量，且其占用字节数会正常计入 `sizeof(对象)` 结果中"
        },
        {
          "key": "B",
          "text": "静态成员函数内部可直接读写该类的普通非静态成员变量，并且允许声明为 `virtual` 虚函数参与多态动态派发"
        },
        {
          "key": "C",
          "text": "静态成员属整个类（共享、不计入 `sizeof`，常类外定义）；静态成员函数无 `this`，仅访静态成员"
        },
        {
          "key": "D",
          "text": "静态成员函数与普通成员函数一样，必须先在栈或堆上实例化出具体的类对象后，才能通过对象点号语法发起调用"
        }
      ],
      "answer": "C",
      "explanation": "一个极好记的因果链：**因为静态成员函数可以脱离任何具体对象直接通过 `ClassName::func()` 调用（D 错），所以它天生没有 `this` 指针** → 没 `this` 就既找不到普通非静态成员变量（B 错），也找不到对象里的 `vptr`（不能为 `virtual`）！同时类内声明的普通非 `inline` 静态成员变量必须在 `.cpp` 类外定义一次（如 `int MyClass::cnt = 0;`），否则链接报 `undefined reference`（C++17 起支持 `inline static` 类内一步定义）。"
    },
    {
      "id": "v2-cpp-exc-1",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "extern C",
        "混合编程",
        "Name Mangling",
        "嵌入式驱动"
      ],
      "question": "在 STM32 或嵌入式 Linux 的 C++ 工程中，需要 `#include` 官方纯 C 编写的 HAL 库/传感器驱动头文件 `aht20.h`。如果不加下面这段包裹代码，链接阶段经常直接报错 `undefined reference to 'aht20_read()'`：\n```cpp\n#ifdef __cplusplus\nextern \"C\" {\n#endif\nint aht20_read(float *t, float *h);\n#ifdef __cplusplus\n}\n#endif\n```\n`extern \"C\"` 解决的最核心底层问题是？",
      "options": [
        {
          "key": "A",
          "text": "防止同一个头文件 `aht20.h` 被多个 `.cpp` 源文件重复包含引发重定义冲突，作用与 `#ifndef/#define/#endif` 护栏一致"
        },
        {
          "key": "B",
          "text": "指示 C 编译器在预处理和编译阶段自动把头文件中的所有纯 C 函数声明翻译重写为兼容 C++ 命名空间的类与重载函数"
        },
        {
          "key": "C",
          "text": "在运行期为纯 C 驱动函数关闭 C++ 异常栈展开检查，使其调用开销提升至与内联汇编及虚函数派发完全齐平"
        },
        {
          "key": "D",
          "text": "告知 C++ 按 C 规则生成未修饰符号（关 Name Mangling），以正确链接 C 编译出的 `aht20_read`"
        }
      ],
      "answer": "D",
      "explanation": "把刚刚学过的 **Name Mangling** 瞬间落地到嵌入式真实工程！`aht20.c` 是由 C 编译器编进 `aht20.o` 的，符号表里名字就是朴素的 `aht20_read`；而你的 `main.cpp` 用 C++ 编译器编译，没加 `extern \"C\"` 时，C++ 编译器按规则去寻找修饰后的符号 `_Z10aht20_readPfS_`——链接器翻遍 `aht20.o` 根本找不到，直接报 `undefined reference`！加上 `#ifdef __cplusplus extern \"C\" { #endif` 后，同一份 `.h` 既能被 `.c` 文件无报错包含（C 编译器没定义 `__cplusplus` 自动跳过），又能让 `.cpp` 文件按 C 链接约定精准对齐符号！翻开你工程里任意一个 STM32 HAL 头文件，顶部底部全都有这套黄金护栏！"
    },
    {
      "id": "v2-cpp-non-1",
      "category": "C++核心（嵌软视角）",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "纯虚函数",
        "抽象类",
        "delete",
        "禁止拷贝"
      ],
      "question": "200 页 PDF《面向对象篇》第 23~24 题：在现代 C++（C++11+）设计一个底层硬件外设驱动基类（如 `SpiBus`），既想**禁止基类被直接实例化**、又想**禁止外设驱动对象被拷贝复制**，最标准优雅的写法组合是？",
      "options": [
        {
          "key": "A",
          "text": "在基类定义至少一个纯虚函数（`= 0`）成抽象类禁实例化，并将拷贝构造与拷贝赋值标为 `= delete` 禁拷贝"
        },
        {
          "key": "B",
          "text": "将基类内的全部操作接口统一声明为 `static` 静态成员函数，即可同时实现多态抽象契约并从语法上禁止拷贝"
        },
        {
          "key": "C",
          "text": "只需把基类的析构函数设为 `private` 私有权限，即可既允许外部在栈上自由创建对象，又彻底禁止外设对象被拷贝"
        },
        {
          "key": "D",
          "text": "在基类默认构造函数体内放置 `while (1);` 死循环阻止外部构造，并将所有数据成员设为 `private` 以防拷贝"
        }
      ],
      "answer": "A",
      "explanation": "把 C++ 面向对象接口设计的两条黄金标准一次收尾：① 含至少一个**纯虚函数 `= 0`** 的类叫**抽象类（Abstract Class）**，它就是纯粹的驱动接口契约（类似你 STM32 里的 `i2c_ops_t` 接口规范！），编译器直接禁止直接实例化基类对象，强迫具体驱动子类（如 `Stm32Spi2`）必须完整实现全部纯虚接口；② 硬件外设句柄（串口、SPI 控制器、文件描述符）天然独占不可复制，C++11 用 **`SpiBus(const SpiBus &) = delete; SpiBus &operator=(const SpiBus &) = delete;`** 干净利落地在编译期一刀封死拷贝，比 C++98 时期把拷贝塞进 `private` 不实现清晰十倍！"
    }
  ]
};
