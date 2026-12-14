window.QUESTION_DATA = {
  "meta": {
    "version": "1.4.0",
    "title": "嵌入式/Linux驱动刷题册",
    "updatedAt": "2026-12-15"
  },
  "categories": [
    "C语言",
    "C++",
    "操作系统",
    "Linux",
    "Linux驱动",
    "单片机",
    "单板硬件",
    "网络",
    "算法"
  ],
  "questions": [
    {
      "id": "c-001",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "指针",
        "const"
      ],
      "question": "对于声明 `int *const p;`，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "`p` 和它指向的数据都不可修改"
        },
        {
          "key": "B",
          "text": "`p` 指向的 `int` 数据是常量，不能通过 `p` 修改数据，但 `p` 可以改指向"
        },
        {
          "key": "C",
          "text": "该声明语法错误，编译不通过"
        },
        {
          "key": "D",
          "text": "`p` 本身是常量指针，不能再指向别的变量，但可以修改它所指向的数据"
        }
      ],
      "answer": "D",
      "explanation": "const 修饰的是紧跟其后的 `*p` 还是 `p`，决定了谁不可改：\n\n```c\nint a = 10, b = 20;\nint *const p = &a;   // const 修饰 p：指针本身只读\n*p = 30;             // OK：可以修改指向的内容\n// p = &b;           // 编译报错：assignment of read-only variable 'p'\n```\n\n对比记忆：`const int *p` 是「指向常量的指针」，`int *const p` 是「常量指针」。\n\n指针本质就是一个存放地址的变量，`*p = 30` 编译后在 ARM 上大致对应：\n\n```asm\nLDR R0, =p      ; R0 取出 p 中存放的地址\nMOV R1, #30\nSTR R1, [R0]    ; 寄存器间接寻址：把 30 写入该地址\n```"
    },
    {
      "id": "ld-001",
      "category": "Linux驱动",
      "type": "multiple",
      "difficulty": 3,
      "tags": [
        "中断上下文",
        "睡眠",
        "自旋锁"
      ],
      "question": "在硬中断处理函数（hardirq 上下文）中，下列哪些操作是**不允许**的？",
      "options": [
        {
          "key": "A",
          "text": "调用 `schedule()` 主动让出 CPU"
        },
        {
          "key": "B",
          "text": "调用 `kmalloc(..., GFP_KERNEL)` 分配内存"
        },
        {
          "key": "C",
          "text": "使用 `mutex_lock()` 获取互斥锁"
        },
        {
          "key": "D",
          "text": "通过 `readl()` / `writel()` 读写外设寄存器"
        }
      ],
      "answer": [
        "A",
        "B",
        "C"
      ],
      "explanation": "硬中断上下文没有进程实体，**任何可能导致睡眠/调度的操作都是非法的**，一睡就没人能把它唤醒。\n\n- A 错：`GFP_KERNEL` 内存不足时会回收、睡眠；中断里只能用 `GFP_ATOMIC`。\n- B 错：不能主动调度，中断只能尽快执行完返回。\n- C 对：读写 MMIO 寄存器是中断处理的常规操作，不睡眠。\n- D 错：`mutex` 竞争时会睡眠；中断里保护临界区只能用自旋锁：\n\n```c\n// 中断上下文正确写法：自旋锁，绝不睡眠\nspin_lock(&dev->lock);\nwritel(val, dev->base + REG_DATA);\nspin_unlock(&dev->lock);\n```\n\n记忆口诀：中断上下文「不调度、不睡眠、不拿 mutex」，耗时工作往后丢给 tasklet / 软中断 / threaded IRQ。"
    },
    {
      "id": "ld-002",
      "category": "Linux驱动",
      "type": "text",
      "difficulty": 1,
      "tags": [
        "设备树",
        "platform驱动",
        "匹配"
      ],
      "question": "设备树节点中，用于与 platform 驱动进行匹配的字符串属性名是什么？",
      "options": null,
      "answer": [
        "compatible"
      ],
      "explanation": "设备树靠节点的 `compatible` 属性存放「厂商,设备名」形式的匹配串，驱动里用 `of_match_table` 对应：\n\n```dts\n&usart1 {\n    compatible = \"st,stm32-uart\";   // 就是这个属性\n    reg = <0x40011000 0x400>;\n    interrupts = <37>;\n    status = \"okay\";\n};\n```\n\n```c\nstatic const struct of_device_id stm32_uart_of_match[] = {\n    { .compatible = \"st,stm32-uart\" },\n    { /* sentinel */ }\n};\n\nstatic struct platform_driver stm32_uart_driver = {\n    .probe  = stm32_uart_probe,\n    .driver = {\n        .name = \"stm32-uart\",\n        .of_match_table = stm32_uart_of_match,\n    },\n};\nmodule_platform_driver(stm32_uart_driver);\n```\n\n匹配流程：内核展开设备树 → 生成 platform_device → bus 层比对两边的 `compatible` → 命中则调用驱动的 `probe()`。"
    },
    {
      "id": "kw-001",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "continue",
        "循环"
      ],
      "question": "在 STM32 项目中遍历一个 128 点采样数组，遇到超出量程的异常点时只想跳过该点、继续处理后面的采样，应该用哪个关键字？",
      "options": [
        {
          "key": "A",
          "text": "break"
        },
        {
          "key": "B",
          "text": "continue"
        },
        {
          "key": "C",
          "text": "return"
        },
        {
          "key": "D",
          "text": "goto"
        }
      ],
      "answer": "B",
      "explanation": "**continue** 只结束本次循环体中剩余语句，立即进入下一次循环条件判定，后面的采样继续处理。\n\n- break：直接跳出整个循环，后面的点不再处理\n- return：整个函数退出\n\n**陷阱**：嵌套循环里 continue 和 break 都只作用于最近的那一层循环，想跨层控制需要额外的标志位。"
    },
    {
      "id": "kw-002",
      "category": "C语言",
      "type": "multiple",
      "difficulty": 2,
      "tags": [
        "break",
        "switch",
        "作用域"
      ],
      "question": "关于 break 的作用范围，下列说法正确的有？",
      "options": [
        {
          "key": "A",
          "text": "一个 break 可以直接跳出多层嵌套循环"
        },
        {
          "key": "B",
          "text": "嵌套循环中 break 只跳出最近的一层循环"
        },
        {
          "key": "C",
          "text": "只能用在循环语句和 switch-case 语句中"
        },
        {
          "key": "D",
          "text": "for 循环内 switch 里的 break 只跳出 switch，不影响 for"
        }
      ],
      "answer": [
        "B",
        "C",
        "D"
      ],
      "explanation": "break 没有「跳多层」的能力，D 错。\n\n多层嵌套想一次性退出，常见两种写法：\n\n```c\n// 1. 标志位\nint done = 0;\nfor (int i = 0; i < N && !done; i++)\n    for (int j = 0; j < N; j++)\n        if (target) { done = 1; break; }\n\n// 2. goto（Linux 内核里常见的合法用法）\nfor (...) for (...) if (fatal) goto out;\nout:\n    ;\n```\n\n**考点**：面试官常用「for 里套 switch，case 里的 break 跳谁」来挖坑，答案是只跳 switch。"
    },
    {
      "id": "kw-003",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "volatile",
        "寄存器",
        "编译优化"
      ],
      "question": "STM32 串口驱动里用 `while (REG_SR & RXNE);` 等待接收标志位。如果寄存器映射指针没有加 volatile，最可能发生什么？",
      "options": [
        {
          "key": "A",
          "text": "没有任何影响"
        },
        {
          "key": "B",
          "text": "MCU 自动复位"
        },
        {
          "key": "C",
          "text": "编译器发现寄存器值在循环里「没变」，把重复读取优化成一次，变成死循环"
        },
        {
          "key": "D",
          "text": "编译器直接报错"
        }
      ],
      "answer": "C",
      "explanation": "寄存器映射必须用 volatile：\n\n```c\n#define REG_SR (*(volatile uint32_t *)0x40001000UL)\nwhile (REG_SR & RXNE) { /* 每次都必须真实读取硬件寄存器 */ }\n```\n\n没有 volatile 时，编译器视角里循环条件没有写入操作，会把它优化成只读一次甚至直接判定为死循环，硬件后续置位软件根本看不到。\n\n**volatile 三大使用场景**：① 内存映射的硬件寄存器；② 中断服务函数里修改、主循环读取的全局变量；③ 多线程共享的标志变量。"
    },
    {
      "id": "kw-004",
      "category": "C语言",
      "type": "multiple",
      "difficulty": 3,
      "tags": [
        "volatile",
        "原子性",
        "内存屏障"
      ],
      "question": "关于 volatile，下列说法正确的有？",
      "options": [
        {
          "key": "A",
          "text": "等价于内存屏障，能阻止 CPU 对指令重排序"
        },
        {
          "key": "B",
          "text": "保证每次访问都从内存/寄存器重新读取，不缓存到寄存器"
        },
        {
          "key": "C",
          "text": "适合修饰硬件寄存器映射变量"
        },
        {
          "key": "D",
          "text": "保证 `v++` 这类操作的原子性"
        }
      ],
      "answer": [
        "B",
        "C"
      ],
      "explanation": "volatile 只管「别优化、每次真读」，不保证另外两件事：\n\n- B 错：`v++` 是读-改-写三步，volatile 不合并指令，多核并发仍需原子操作或锁\n- C 错：volatile 不提供内存屏障语义，多核顺序一致性要用 `dmb`/`smp_mb()` 等屏障\n\n**大厂陷阱**：很多人把「volatile 变量 + 多线程」当成同步手段，这是常见的错误认知，Linux 内核里共享变量走的是 barrier、atomic、lock 体系。"
    },
    {
      "id": "kw-005",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "结构体",
        "字节对齐"
      ],
      "question": "32 位系统默认对齐方式下，`struct S { char a; int b; char c; };` 的 sizeof 结果是？",
      "options": [
        {
          "key": "A",
          "text": "16"
        },
        {
          "key": "B",
          "text": "12"
        },
        {
          "key": "C",
          "text": "8"
        },
        {
          "key": "D",
          "text": "6"
        }
      ],
      "answer": "B",
      "explanation": "两条对齐规则：① 成员偏移量必须是自身大小的整数倍；② 结构体总大小必须是最大成员大小的整数倍。\n\n```text\n偏移 0: a（1 字节）\n偏移 1-3: 填充\nb 要 4 字节对齐 → 偏移 4-7\n偏移 8: c（1 字节）\n偏移 9-11: 尾部填充，凑到 4 的倍数\n总计 12 字节\n```\n\n**考点**：调换成员顺序（把两个 char 放一起）可以省内存，这也是为什么实际驱动里结构体成员常按大小排序。需要取消对齐时用 `#pragma pack(1)` 或 `__attribute__((packed))`。"
    },
    {
      "id": "kw-006",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "union",
        "大小计算"
      ],
      "question": "64 位系统下，`typedef union { double d; int k[5]; char c; } DATE;` 的 sizeof 结果是？",
      "options": [
        {
          "key": "A",
          "text": "8"
        },
        {
          "key": "B",
          "text": "24"
        },
        {
          "key": "C",
          "text": "20"
        },
        {
          "key": "D",
          "text": "32"
        }
      ],
      "answer": "B",
      "explanation": "union 所有成员共用同一块内存，大小要同时满足：能容下最大的成员，且是最大对齐字节数的整数倍。\n\n- `k[5]` 占 5×4 = 20 字节，是最大成员\n- double 对齐要求 8 字节，20 向上取到 8 的倍数 → 24\n\n**对比 struct**：struct 是各成员空间叠加（还要对齐），union 是成员空间覆盖，同一时刻只存一个成员有效。"
    },
    {
      "id": "kw-007",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "大小端",
        "union"
      ],
      "question": "用 `union { short t; char b[2]; } u; u.t = 0x0102;` 判断字节序，在 x86 / 默认 ARM 的小端模式下，`b[0]` 的值是？",
      "options": [
        {
          "key": "A",
          "text": "0x00"
        },
        {
          "key": "B",
          "text": "0x02"
        },
        {
          "key": "C",
          "text": "0x10"
        },
        {
          "key": "D",
          "text": "0x01"
        }
      ],
      "answer": "B",
      "explanation": "小端模式：数据的**低字节存放在低地址**。\n\n- 0x0102 的低字节是 0x02，b[0] 位于低地址，所以 b[0] = 0x02，b[1] = 0x01\n- 大端则相反，b[0] = 0x01\n\n记忆口诀：小端 = 小（低）字节在低地址，和我们写数字的习惯顺序相反。网络协议字节序规定为大端，所以 TCP/IP 里要走 htons/htonl 转换。"
    },
    {
      "id": "kw-008",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "enum",
        "枚举"
      ],
      "question": "`enum { a, b = 5, c, d = 4, e };` 中，e 的值是？",
      "options": [
        {
          "key": "A",
          "text": "4"
        },
        {
          "key": "B",
          "text": "6"
        },
        {
          "key": "C",
          "text": "0"
        },
        {
          "key": "D",
          "text": "5"
        }
      ],
      "answer": "D",
      "explanation": "枚举规则：未显式赋值的成员，值等于**前一个成员加 1**；第一个成员默认从 0 开始。\n\n逐个推导：a=0，b=5，c=6，d=4，e=d+1=5。\n\n**注意**：枚举值允许重复（b 和 e 都是 5 合法），枚举本质是 int 常量，没有独立的类型检查强度。"
    },
    {
      "id": "kw-009",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "宏",
        "typedef",
        "指针"
      ],
      "question": "下面代码中 a 和 b 的实际类型分别是？\n\n```c\n#define MY_PTR int*\nMY_PTR a, b;\n```",
      "options": [
        {
          "key": "A",
          "text": "编译错误"
        },
        {
          "key": "B",
          "text": "都是 int"
        },
        {
          "key": "C",
          "text": "都是 int*"
        },
        {
          "key": "D",
          "text": "a 是 int*，b 是 int"
        }
      ],
      "answer": "D",
      "explanation": "宏是**纯文本替换**，展开后变成：\n\n```c\nint* a, b;   // * 只修饰 a，b 只是普通 int\n```\n\n换成 typedef 才是两个都为指针：\n\n```c\ntypedef int* MY_PTR;\nMY_PTR a, b;  // a、b 都是 int*\n```\n\n**陷阱**：这是 `#define` 和 typedef 最经典的区别题，宏不做语法理解，typedef 是真正的类型别名。"
    },
    {
      "id": "kw-010",
      "category": "C语言",
      "type": "multiple",
      "difficulty": 3,
      "tags": [
        "const",
        "常量指针"
      ],
      "question": "对于 `const int *const p;`，下列说法正确的有？",
      "options": [
        {
          "key": "A",
          "text": "被指向的那个变量本身一定是常量，任何方式都改不了"
        },
        {
          "key": "B",
          "text": "p 本身不能再改指向别的变量"
        },
        {
          "key": "C",
          "text": "p 可以改指向，只是数据只读"
        },
        {
          "key": "D",
          "text": "不能通过 p 修改它所指向的数据"
        }
      ],
      "answer": [
        "B",
        "D"
      ],
      "explanation": "两个 const 双重限制：\n\n- 左边的 const 修饰 `*p`：不能通过 p 改数据\n- 右边的 const 修饰 p：指针本身只读\n\n口诀：**左定值，右定向**。\n\nD 是易错陷阱：const 限制的只是「通过 p 访问」这条路径，如果原变量不是 const，用另一个普通指针仍能修改它。\n\n```c\nint x = 10;\nconst int *const p = &x;\nint *q = &x;\n*q = 20;  // 合法，x 确实变了\n```"
    },
    {
      "id": "kw-011",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "extern",
        "链接",
        "头文件"
      ],
      "question": "头文件中写了 `extern int a = 30;`，该头文件被三个 .c 文件包含，编译链接时会怎样？",
      "options": [
        {
          "key": "A",
          "text": "正常工作，a 只初始化一次"
        },
        {
          "key": "B",
          "text": "链接报错 multiple definition"
        },
        {
          "key": "C",
          "text": "编译器自动合并成一个定义"
        },
        {
          "key": "D",
          "text": "只有警告，不影响运行"
        }
      ],
      "answer": "B",
      "explanation": "extern 声明一旦带了初始化，就不再是声明而是**定义**，每个包含该头文件的源文件都生成一份 a，链接时冲突。\n\n正确分工：\n\n```c\n// main.c 里定义\nint a = 30;\n\n// common.h 里声明，不初始化\nextern int a;\n```\n\n**考点**：声明不分配存储空间，定义才分配；extern 的作用是告诉编译器「这个变量在别的文件定义，别再给我开空间」。"
    },
    {
      "id": "kw-012",
      "category": "C语言",
      "type": "text",
      "difficulty": 1,
      "tags": [
        "static",
        "存储期"
      ],
      "question": "函数内的 static 局部变量和普通局部变量最关键的区别是什么？（用自己的话答核心点即可）",
      "options": null,
      "answer": [
        "只初始化一次",
        "初始化一次",
        "生命周期到程序结束"
      ],
      "explanation": "static 局部变量的三个特征：\n\n1. **只初始化一次**，下次进函数保留上一次的值，有「记忆」\n2. 生命周期从第一次调用延续到整个程序结束，不随函数返回销毁\n3. 存储在静态数据段（.data/.bss），普通局部变量在栈上\n\n另外两个 static 用法：修饰全局变量/函数时，把它们的作用域限制在**本文件**，外部文件无法链接访问，避免命名冲突。\n\n**面试官视角**：常追问「static 变量存哪、什么时候初始化」，答数据段、main 之前完成初始化即可。"
    },
    {
      "id": "kw-013",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "sizeof",
        "strlen"
      ],
      "question": "`char str[10] = \"hello\";` 中，`sizeof(str)` 和 `strlen(str)` 分别是？",
      "options": [
        {
          "key": "A",
          "text": "5，10"
        },
        {
          "key": "B",
          "text": "10，5"
        },
        {
          "key": "C",
          "text": "6，5"
        },
        {
          "key": "D",
          "text": "10，6"
        }
      ],
      "answer": "B",
      "explanation": "两者本质不同：\n\n- **sizeof** 是关键字，编译期计算整个数组占用的内存，10 字节\n- **strlen** 是库函数，运行期从首地址数到第一个 `\\0`，hello 是 5\n\n**陷阱**：数组退化成指针后（比如传给函数），sizeof 拿到的是指针大小而不是数组大小，这是高频错误。"
    },
    {
      "id": "kw-014",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "sizeof",
        "编译期"
      ],
      "question": "下面代码的输出是？\n\n```c\nint a = 2;\nprintf(\"%d,\", sizeof(a++));\nprintf(\"%d\", a);\n```",
      "options": [
        {
          "key": "A",
          "text": "编译错误"
        },
        {
          "key": "B",
          "text": "4,2"
        },
        {
          "key": "C",
          "text": "4,3"
        },
        {
          "key": "D",
          "text": "2,3"
        }
      ],
      "answer": "B",
      "explanation": "sizeof 在编译期只确定表达式结果类型的大小，**括号里的表达式不会真正执行**，所以 a++ 不发生，a 仍然是 2。\n\n可变长度数组（VLA）是例外：VLA 的 sizeof 要运行期计算，但本题 a++ 是 int 表达式，不涉及 VLA。"
    },
    {
      "id": "kw-015",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "指针",
        "sizeof"
      ],
      "question": "32 位系统下，`int *p;` 定义后 `sizeof(p)` 的结果是？",
      "options": [
        {
          "key": "A",
          "text": "取决于 int 大小"
        },
        {
          "key": "B",
          "text": "8"
        },
        {
          "key": "C",
          "text": "4"
        },
        {
          "key": "D",
          "text": "1"
        }
      ],
      "answer": "C",
      "explanation": "指针变量存放的是内存地址，32 位系统地址宽度 32 位，任何类型的指针都占 4 字节；64 位系统则是 8 字节。\n\n**易错点**：`sizeof(p)` 看指针本身，`sizeof(*p)` 看指向的数据类型，二者不要混淆。"
    },
    {
      "id": "kw-016",
      "category": "C语言",
      "type": "multiple",
      "difficulty": 2,
      "tags": [
        "switch",
        "case穿透"
      ],
      "question": "关于 switch-case 语句，下列说法正确的有？",
      "options": [
        {
          "key": "A",
          "text": "case 没有 break 会穿透，继续执行后续 case 的语句"
        },
        {
          "key": "B",
          "text": "default 子句必须写在所有 case 之后"
        },
        {
          "key": "C",
          "text": "case 后面必须是整型常量，不能是运行期变量"
        },
        {
          "key": "D",
          "text": "switch 表达式不能是 float / double"
        }
      ],
      "answer": [
        "A",
        "C",
        "D"
      ],
      "explanation": "D 错：default 只是没有 case 命中时的兜底，语法上可以放在任何位置，习惯上才写最后。\n\n穿透特性有时是故意利用的（多个 case 共用一段处理逻辑），但更多时候是漏写 break 的 bug，面试写代码时要主动说明。"
    },
    {
      "id": "kw-017",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "短路求值"
      ],
      "question": "`int a = 2, b = 3; if (a > 0 || b++ > 2) { }` 执行后 b 的值是？",
      "options": [
        {
          "key": "A",
          "text": "3"
        },
        {
          "key": "B",
          "text": "未定义"
        },
        {
          "key": "C",
          "text": "5"
        },
        {
          "key": "D",
          "text": "4"
        }
      ],
      "answer": "A",
      "explanation": "`||` 短路规则：左边已经为真，整个逻辑或必然成立，**右边表达式根本不执行**，所以 b++ 不发生，b 保持 3。\n\n实际工程意义：把有副作用的表达式放在 `||` 右侧要小心，它可能不被执行；常写的 `if (p != NULL && p->x)` 正是利用短路避免空指针解引用。"
    },
    {
      "id": "kw-018",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "短路求值",
        "逻辑与"
      ],
      "question": "`int a = 2, b = 3; if (a > 5 && b++ > 2) { }` 执行后 b 的值是？",
      "options": [
        {
          "key": "A",
          "text": "4"
        },
        {
          "key": "B",
          "text": "5"
        },
        {
          "key": "C",
          "text": "3"
        },
        {
          "key": "D",
          "text": "2"
        }
      ],
      "answer": "C",
      "explanation": "`&&` 短路规则：左边为假，整个逻辑与必然不成立，右边不执行，b 不自增。\n\n总结：`||` 左真则停，`&&` 左假则停。"
    },
    {
      "id": "kw-019",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "前置++",
        "后置++"
      ],
      "question": "关于前置 `++i` 和后置 `i++`，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "后置永远比前置快"
        },
        {
          "key": "B",
          "text": "两者在任何情况下完全等价"
        },
        {
          "key": "C",
          "text": "内置类型几乎无差别；C++ 自定义类型（迭代器）前置更高效"
        },
        {
          "key": "D",
          "text": "后置不需要临时对象，直接返回引用"
        }
      ],
      "answer": "C",
      "explanation": "后置 ++ 要先保存旧值副本再自增，前置直接自增并返回自身引用。\n\n对 int 这种内置类型编译器会优化掉差异；但 STL 迭代器、智能指针的后置版本必须构造临时对象，所以 STL 代码规范一律写 `++it`。"
    },
    {
      "id": "kw-020",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "左值",
        "右值",
        "i++"
      ],
      "question": "`i++ = 5;` 为什么编译不通过？",
      "options": [
        {
          "key": "A",
          "text": "赋值号左边不允许出现表达式"
        },
        {
          "key": "B",
          "text": "变量 i 没有声明"
        },
        {
          "key": "C",
          "text": "i++ 返回的是保存旧值的临时副本（右值），不能被赋值"
        },
        {
          "key": "D",
          "text": "C 语言不支持自增运算符"
        }
      ],
      "answer": "C",
      "explanation": "左值是有确定存储位置、可以被赋值的表达式；右值是临时数据。\n\n- `i++` 返回自增前的临时副本，是右值，不能放赋值号左边\n- `++i` 返回变量自身的引用，是左值，`++i = 5` 可以编译\n\n**大厂考点**：左值/右值的区分是理解 C++ 移动语义、右值引用的基础。"
    },
    {
      "id": "kw-021",
      "category": "C语言",
      "type": "multiple",
      "difficulty": 2,
      "tags": [
        "局部变量",
        "全局变量",
        "屏蔽"
      ],
      "question": "关于局部变量与全局变量同名，下列说法正确的有？",
      "options": [
        {
          "key": "A",
          "text": "全局变量在该函数内永远无法访问"
        },
        {
          "key": "B",
          "text": "同名本身属于语法错误，编译不通过"
        },
        {
          "key": "C",
          "text": "函数内局部变量会屏蔽同名全局变量，默认操作的是局部变量"
        },
        {
          "key": "D",
          "text": "函数内可用块级 extern 声明重新引用全局变量"
        }
      ],
      "answer": [
        "C",
        "D"
      ],
      "explanation": "C 允许同名，靠作用域就近原则屏蔽，C 错；D 错，可通过下面的方式访问全局：\n\n```c\nint a = 20;          // 全局\nvoid f() {\n    int a = 10;      // 局部\n    {\n        extern int a; // 指向全局 a\n        printf(\"%d\", a);\n    }\n}\n```\n\n**陷阱**：同名屏蔽是真实工程里隐蔽 bug 的来源，规范做法是命名上区分（如全局加 g_ 前缀）。"
    },
    {
      "id": "kw-022",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "字符指针",
        "字符串常量"
      ],
      "question": "执行 `char *s = \"hello\"; s[0] = 'W';` 最可能的结果是？",
      "options": [
        {
          "key": "A",
          "text": "正常修改为 Wello"
        },
        {
          "key": "B",
          "text": "编译器静默忽略修改"
        },
        {
          "key": "C",
          "text": "运行时段错误，字符串常量位于只读存储区"
        },
        {
          "key": "D",
          "text": "编译期直接报错"
        }
      ],
      "answer": "C",
      "explanation": "`char *s = \"hello\"` 指向的是字符串字面量，链接时放在只读数据段，写入触发访问违例。\n\n对比可修改的写法：\n\n```c\nchar s[] = \"hello\";  // 数组在栈上拷贝一份，可改\ns[0] = 'W';          // 合法\n```\n\n现代编译器会对 `char *s = \"hello\"` 给警告，规范写法是 `const char *s = \"hello\"`。"
    },
    {
      "id": "kw-023",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "printf",
        "返回值"
      ],
      "question": "`printf(\"%d\", printf(\"%d\", 241));` 的输出是？",
      "options": [
        {
          "key": "A",
          "text": "2414"
        },
        {
          "key": "B",
          "text": "2413"
        },
        {
          "key": "C",
          "text": "241"
        },
        {
          "key": "D",
          "text": "3241"
        }
      ],
      "answer": "B",
      "explanation": "printf 的返回值是**成功打印的字符个数**。\n\n内层 `printf(\"%d\", 241)` 先输出 241，三个字符，返回 3；外层再把 3 打印出来，连起来就是 2413。\n\n如果格式串带 `\\n`，换行符也算一个字符，返回值会多 1。"
    },
    {
      "id": "mem-001",
      "category": "C语言",
      "type": "multiple",
      "difficulty": 2,
      "tags": [
        "堆",
        "栈",
        "内存分区"
      ],
      "question": "关于堆（heap）和栈（stack）的区别，下列说法正确的有？",
      "options": [
        {
          "key": "A",
          "text": "栈空间小且连续，堆空间大但空闲块以链表管理、不连续"
        },
        {
          "key": "B",
          "text": "栈走一级缓存速度快，堆走二级缓存相对慢且易产生碎片"
        },
        {
          "key": "C",
          "text": "栈由系统自动分配释放，堆由程序员手动 malloc / free"
        },
        {
          "key": "D",
          "text": "栈向低地址增长，堆向高地址增长"
        }
      ],
      "answer": [
        "A",
        "B",
        "C",
        "D"
      ],
      "explanation": "四项都是标准对比维度。\n\n栈上存放局部变量、函数参数、返回地址，函数返回自动回收；堆上存放生命周期不固定的数据，忘记 free 就内存泄漏。\n\n**嵌入式注意**：MCU 里没有 MMU 时，堆是启动文件里预留的一段静态内存，堆大小在链接脚本/启动文件里写死，malloc 返回 NULL 要处理。"
    },
    {
      "id": "mem-002",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "bss",
        "全局变量"
      ],
      "question": "未初始化的全局变量默认存放在哪个段？",
      "options": [
        {
          "key": "A",
          "text": "栈"
        },
        {
          "key": "B",
          "text": ".text 段"
        },
        {
          "key": "C",
          "text": "堆"
        },
        {
          "key": "D",
          "text": ".bss 段"
        }
      ],
      "answer": "D",
      "explanation": "内存分区：\n\n- `.text`：代码和只读常量\n- `.data`：已初始化的全局/静态变量\n- `.bss`：未初始化或初始化为 0 的全局/静态变量，启动代码统一清零，不占可执行文件实际数据空间\n- 栈、堆：运行期使用\n\n**考点**：把大数组初始化为 0 放进 .bss 比在 .data 里带初始数据更省固件体积。"
    },
    {
      "id": "mem-003",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "压栈顺序",
        "调用约定"
      ],
      "question": "C 语言函数调用时，参数的压栈顺序是？",
      "options": [
        {
          "key": "A",
          "text": "从左到右"
        },
        {
          "key": "B",
          "text": "随机顺序"
        },
        {
          "key": "C",
          "text": "所有参数同时压入"
        },
        {
          "key": "D",
          "text": "从右到左"
        }
      ],
      "answer": "D",
      "explanation": "cdecl 调用约定规定参数**从右往左**压栈。这个设计直接服务于可变参数函数：\n\n`printf(\"%d\", x)` 中格式串是第一个参数，它最后压入、位于栈顶，函数内部无论后面有多少个可变参数，都能先确定地拿到格式串。\n\n注意 ARM/AAPCS、x86-64 下前几个参数优先走寄存器，压栈顺序规则体现在剩余的栈参数上。"
    },
    {
      "id": "mem-004",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "栈帧",
        "底层原理",
        "递归"
      ],
      "question": "底层原理：函数调用为什么主要靠栈保存现场和传参，而不是全部放进寄存器？",
      "options": [
        {
          "key": "A",
          "text": "硬件禁止用寄存器传参"
        },
        {
          "key": "B",
          "text": "栈的容量比寄存器小，更安全"
        },
        {
          "key": "C",
          "text": "寄存器访问速度比内存慢"
        },
        {
          "key": "D",
          "text": "寄存器数量有限；栈支持嵌套/递归层层保存现场，返回时按栈帧自动恢复"
        }
      ],
      "answer": "D",
      "explanation": "CPU 通用寄存器只有十几个，函数 A 调 B、B 再调 C 时，每一层都要保存返回地址、保存被调用者寄存器、局部变量，栈帧天然支持这种后进先出的嵌套结构，递归的本质就是不断压入新栈帧。\n\n现代 ABI 是混合方案：前几个参数走寄存器（快），超出部分和溢出寄存器走栈；调用深度超过栈空间就会栈溢出。"
    },
    {
      "id": "mem-005",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "虚拟内存",
        "惰性分配"
      ],
      "question": "物理内存只有 1G 的机器上，`malloc(1.2G)` 可能成功吗？",
      "options": [
        {
          "key": "A",
          "text": "可能成功，malloc 只预留虚拟地址，物理页首次访问才映射"
        },
        {
          "key": "B",
          "text": "malloc 会立即锁占 1.2G 物理内存"
        },
        {
          "key": "C",
          "text": "编译器会直接拒绝编译"
        },
        {
          "key": "D",
          "text": "一定失败，物理内存不够"
        }
      ],
      "answer": "A",
      "explanation": "malloc 成功只表示进程虚拟地址空间完成预留，Linux 采用**按需分页（demand paging）**，物理页在真正读写时才分配，未触碰的部分不占内存。\n\n陷阱：如果后续真的访问了全部 1.2G，超过物理内存加 swap 容量时内核 OOM killer 会杀进程，所以 malloc 成功不等于后续访问安全。"
    },
    {
      "id": "mem-006",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "calloc",
        "malloc"
      ],
      "question": "calloc 相比 malloc 的典型区别是？",
      "options": [
        {
          "key": "A",
          "text": "按元素个数×单元大小传参，并自动把内存清零"
        },
        {
          "key": "B",
          "text": "内存分配在栈上"
        },
        {
          "key": "C",
          "text": "分配的内存不需要 free"
        },
        {
          "key": "D",
          "text": "只能分配字符类型"
        }
      ],
      "answer": "A",
      "explanation": "`calloc(n, size)` 分配 n 个 size 字节的空间并全部初始化为 0，等价于 malloc 后 memset(0)。\n\n实际工程中需要清零的接收缓冲区、数组用 calloc 更简洁；两者都要用 free 释放。"
    },
    {
      "id": "mem-007",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "realloc",
        "指针陷阱"
      ],
      "question": "realloc 扩容时，如果原块后面没有足够连续空间，会发生什么？",
      "options": [
        {
          "key": "A",
          "text": "清空原数据后重新分配"
        },
        {
          "key": "B",
          "text": "只扩容一半"
        },
        {
          "key": "C",
          "text": "另找一块足够大的新区域，拷贝旧数据，自动释放旧块"
        },
        {
          "key": "D",
          "text": "直接失败返回 NULL，原数据丢失"
        }
      ],
      "answer": "C",
      "explanation": "realloc 两种行为：后方空间够就原地扩展；不够就搬迁。\n\n**经典陷阱**：不能写 `p = realloc(p, n)`，一旦返回 NULL，原块仍然有效但指针已被覆盖，既访问不到又无法 free，正确写法：\n\n```c\nvoid *tmp = realloc(p, n);\nif (!tmp) { /* 处理失败，p 仍有效 */ }\nelse p = tmp;\n```"
    },
    {
      "id": "mem-008",
      "category": "C语言",
      "type": "multiple",
      "difficulty": 2,
      "tags": [
        "缓冲区溢出",
        "字符串函数"
      ],
      "question": "下列哪些函数不检查目标缓冲区长度，容易导致缓冲区溢出？",
      "options": [
        {
          "key": "A",
          "text": "strncpy"
        },
        {
          "key": "B",
          "text": "strcpy"
        },
        {
          "key": "C",
          "text": "strcat"
        },
        {
          "key": "D",
          "text": "gets"
        }
      ],
      "answer": [
        "B",
        "C",
        "D"
      ],
      "explanation": "strcpy、strcat 一路复制到 `\\0` 不看容量；gets 连缓冲区大小参数都没有，已被标准废弃。\n\n改进选择：strncpy/strncat（注意手动补 `\\0`）、snprintf、fgets。安全编码规范和面试都要求主动说明边界检查。"
    },
    {
      "id": "mem-009",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "栈大小",
        "ulimit"
      ],
      "question": "Linux 下用户进程栈的默认典型大小是？",
      "options": [
        {
          "key": "A",
          "text": "2MB"
        },
        {
          "key": "B",
          "text": "64KB"
        },
        {
          "key": "C",
          "text": "1GB"
        },
        {
          "key": "D",
          "text": "8MB"
        }
      ],
      "answer": "D",
      "explanation": "Linux 默认栈约 8MB，用 `ulimit -s` 查看和调整；Windows 默认为 1–2MB。\n\n嵌入式 RTOS 里任务栈是创建任务时手动指定的数组，分配过大会浪费 RAM，过小会被栈溢出踩内存，常配合高水位检查（uxTaskGetStackHighWaterMark）调大小。"
    },
    {
      "id": "mem-010",
      "category": "C语言",
      "type": "multiple",
      "difficulty": 3,
      "tags": [
        "字节对齐",
        "硬件"
      ],
      "question": "关于字节对齐存在的原因，下列说法正确的有？",
      "options": [
        {
          "key": "A",
          "text": "对齐避免一个数据跨两个总线字、需要拼接读取"
        },
        {
          "key": "B",
          "text": "部分架构（如早期 ARM）非对齐访问会触发 fault 异常"
        },
        {
          "key": "C",
          "text": "对齐的数据一个总线周期就能读完，访问效率高"
        },
        {
          "key": "D",
          "text": "对齐通过填充减少了内存占用"
        }
      ],
      "answer": [
        "A",
        "B",
        "C"
      ],
      "explanation": "D 说反了：对齐插入填充字节，**增加**了内存占用，换来的是访问效率和兼容性。\n\nCortex-M 上非对齐访问部分指令支持但性能下降，STR 等指令直接产生 UsageFault；DMA 等外设更是要求地址和宽度对齐。"
    },
    {
      "id": "ptr-001",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "指针运算"
      ],
      "question": "32 位系统下，`int *p = (int *)0; p++;` 执行后 p 的地址值是？",
      "options": [
        {
          "key": "A",
          "text": "1"
        },
        {
          "key": "B",
          "text": "0"
        },
        {
          "key": "C",
          "text": "4"
        },
        {
          "key": "D",
          "text": "8"
        }
      ],
      "answer": "C",
      "explanation": "指针加减的步长 = **它指向类型的大小**，不是固定 1。int 占 4 字节，p++ 向后移动一个 int，地址变 4。\n\n`char *` 步长才是 1；数组指针 `int (*p)[4]` 步长是 16。这是指针运算最核心的规则。"
    },
    {
      "id": "ptr-002",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "函数指针",
        "回调"
      ],
      "question": "能指向 `int func(int, int)` 这类函数的函数指针，正确声明是？",
      "options": [
        {
          "key": "A",
          "text": "int (*p)(int, int)"
        },
        {
          "key": "B",
          "text": "int *p(int, int)"
        },
        {
          "key": "C",
          "text": "int *func(int, int)"
        },
        {
          "key": "D",
          "text": "(int *) p(int, int)"
        }
      ],
      "answer": "A",
      "explanation": "括号让 * 先与 p 结合，说明 p 是指针，指向参数为两个 int、返回 int 的函数。\n\n使用场景就是**回调**：Linux 驱动的 `struct file_operations` 本质是装满函数指针的结构体，中断回调、qsort 比较函数也都靠它。\n\n`int *p(int,int)` 不加括号会被解析成「返回 int* 的函数」，意思完全不同。"
    },
    {
      "id": "ptr-003",
      "category": "C语言",
      "type": "multiple",
      "difficulty": 2,
      "tags": [
        "指针数组",
        "数组指针"
      ],
      "question": "关于 `int *p[4];` 和 `int (*p)[4];`，正确的说法有？",
      "options": [
        {
          "key": "A",
          "text": "前者是数组，4 个元素每个都是 int*"
        },
        {
          "key": "B",
          "text": "前者是一个指针"
        },
        {
          "key": "C",
          "text": "两者声明完全等价"
        },
        {
          "key": "D",
          "text": "后者是指针，指向含 4 个 int 的数组，步长 16 字节"
        }
      ],
      "answer": [
        "A",
        "D"
      ],
      "explanation": "优先级 `[]` 高于 `*`：\n\n- `int *p[4]`：p 先和 [4] 结合成数组，元素是指针 → 指针数组\n- `int (*p)[4]`：括号强制 p 先是指针，指向数组 → 数组指针\n\n口诀：先数组后指针看括号，二维数组传参时形参 `int (*p)[4]` 就是这个用法。"
    },
    {
      "id": "ptr-004",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "野指针"
      ],
      "question": "下列哪一项**不属于**野指针的典型产生原因？",
      "options": [
        {
          "key": "A",
          "text": "函数返回局部变量的地址，栈帧已销毁"
        },
        {
          "key": "B",
          "text": "指针声明时加了 const 修饰"
        },
        {
          "key": "C",
          "text": "free 之后没有置 NULL，继续解引用"
        },
        {
          "key": "D",
          "text": "指针定义后未初始化"
        }
      ],
      "answer": "B",
      "explanation": "const 只限制通过该指针修改，和指向是否合法无关，不是野指针成因。\n\n野指针三大来源：未初始化、释放后未置空、返回/指向已失效内存。防御手段：初始化即 NULL、free 后立刻置 NULL、不返回栈上地址。"
    },
    {
      "id": "ptr-005",
      "category": "C语言",
      "type": "text",
      "difficulty": 1,
      "tags": [
        "引用",
        "指针"
      ],
      "question": "C++ 中引用和指针最关键的区别是什么？（答出核心点即可）",
      "options": null,
      "answer": [
        "必须初始化",
        "不能为空",
        "不能改指向"
      ],
      "explanation": "引用的三个硬性特征：\n\n1. 定义时**必须初始化**\n2. 不能有空引用，绑定后**不能再改绑**到别的对象\n3. 语义上是对象的别名，使用时不需要解引用\n\n指针可以为空、可以改指向、需要手动 * 访问。引用的存在消灭了空指针和误改指向的一类 bug，也是运算符重载语法自然的基础。"
    },
    {
      "id": "ptr-006",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "指针常量",
        "常量指针"
      ],
      "question": "`int * const p;` 中 const 的约束含义是？",
      "options": [
        {
          "key": "A",
          "text": "指向的内容不能改，指针可以改指向"
        },
        {
          "key": "B",
          "text": "指针本身的指向不能改，指向的内容可以改"
        },
        {
          "key": "C",
          "text": "语法错误，const 不能放在这里"
        },
        {
          "key": "D",
          "text": "指向和内容都不能改"
        }
      ],
      "answer": "B",
      "explanation": "口诀：**const 在 * 右边锁指针，在 * 左边锁内容**。\n\n- `int * const p`：指针常量，p 是 const，不能再指向别处，但 `*p` 可写\n- `const int *p` / `int const *p`：常量指针，不能通过 p 改内容，但 p 可以改指向\n- `const int * const p`：两个都锁\n\n驱动里寄存器地址常用 `volatile uint32_t * const reg` 这类组合。"
    },
    {
      "id": "ptr-007",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "sizeof",
        "数组名"
      ],
      "question": "64 位系统下，`int num[100];` 中 `sizeof(num)` 和 `sizeof(&num)` 分别是？",
      "options": [
        {
          "key": "A",
          "text": "400，400"
        },
        {
          "key": "B",
          "text": "400，8"
        },
        {
          "key": "C",
          "text": "8，8"
        },
        {
          "key": "D",
          "text": "100，8"
        }
      ],
      "answer": "B",
      "explanation": "sizeof(num) 中数组名没有退化，得到整个数组 100×4=400；&num 的类型是数组指针 `int (*)[100]`，sizeof 一个指针在 64 位下是 8。\n\n注意：num 和 &num 数值上地址相同，但类型不同，+1 的步长完全不同（num+1 走 4 字节，&num+1 走 400 字节）。"
    },
    {
      "id": "ptr-008",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "负下标",
        "指针运算"
      ],
      "question": "C 语言中数组下标写成负数，例如 `p[-1]`，结果如何？",
      "options": [
        {
          "key": "A",
          "text": "运行一定段错误"
        },
        {
          "key": "B",
          "text": "自动取绝对值变成 p[1]"
        },
        {
          "key": "C",
          "text": "语法合法，等价于 *(p-1)，向前寻址一个元素"
        },
        {
          "key": "D",
          "text": "编译器直接报错，下标不能为负"
        }
      ],
      "answer": "C",
      "explanation": "下标本质是指针运算，`p[i]` 等价于 `*(p+i)`，i 为负就是向前寻址，语法完全合法。\n\n真实用途：指针指向数组中间元素时，用负下标访问前面的元素很常见；但要自己保证没越界，越界访问是未定义行为。"
    },
    {
      "id": "ptr-009",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "指针减法"
      ],
      "question": "同一数组内两个 int 指针相减 `q - p`，结果表示？",
      "options": [
        {
          "key": "A",
          "text": "两个地址相差的字节数"
        },
        {
          "key": "B",
          "text": "两个指针的地址之和"
        },
        {
          "key": "C",
          "text": "两者之间相隔的元素个数"
        },
        {
          "key": "D",
          "text": "没有意义，编译报错"
        }
      ],
      "answer": "C",
      "explanation": "指针相减的结果是 `(地址差)/sizeof(指向类型)`，单位是元素个数。\n\n只有指向**同一数组内**的两个指针相减才有定义，跨数组相减是未定义行为；指针之间只允许减法和比较，不允许相加，相加没有任何语义。"
    },
    {
      "id": "ptr-010",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "数组传参",
        "退化"
      ],
      "question": "64 位下，形参写成 `void f(int a[100])`，函数内 `sizeof(a)` 是？",
      "options": [
        {
          "key": "A",
          "text": "100"
        },
        {
          "key": "B",
          "text": "4"
        },
        {
          "key": "C",
          "text": "400"
        },
        {
          "key": "D",
          "text": "8"
        }
      ],
      "answer": "D",
      "explanation": "数组作为函数参数时**自动退化成指向首元素的指针**，方括号里的 100 会被编译器忽略，sizeof(a) 得到指针大小 8（32 位是 4）。\n\n所以数组长度必须单独作为参数传入，或者约定哨兵结尾。"
    },
    {
      "id": "ptr-011",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "free",
        "悬空指针"
      ],
      "question": "执行 `free(p);` 之后，指针 p 的状态是？",
      "options": [
        {
          "key": "A",
          "text": "指针变量本身被销毁"
        },
        {
          "key": "B",
          "text": "自动变成 NULL"
        },
        {
          "key": "C",
          "text": "指向的内容被清零"
        },
        {
          "key": "D",
          "text": "仍保存原地址，变成悬空指针，解引用是未定义行为"
        }
      ],
      "answer": "D",
      "explanation": "free 只归还内存使用权，不会修改 p 的值，也不会清零内容。此时 p 指向的内存可能已被分配器复用，解引用结果不可预测。\n\n规范动作：`free(p); p = NULL;`，置空后即使误操作也是可预测的空指针访问，方便定位。"
    },
    {
      "id": "ptr-012",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "二级指针",
        "传参"
      ],
      "question": "要在一个函数内部修改外部指针变量本身的指向，形参应该怎么设计？",
      "options": [
        {
          "key": "A",
          "text": "传一级指针"
        },
        {
          "key": "B",
          "text": "传二级指针（指针的地址）"
        },
        {
          "key": "C",
          "text": "传 int 变量"
        },
        {
          "key": "D",
          "text": "传结构体值副本"
        }
      ],
      "answer": "B",
      "explanation": "通用规律：想在函数内修改什么类型的变量，就传它的地址。要改 int 传 int*，要改 int* 就传 int**。\n\n```c\nvoid alloc_buf(char **p) {\n    *p = malloc(100);  // 通过二级指针改写外部指针\n}\nchar *buf = NULL;\nalloc_buf(&buf);\n```\n\n另一种等价做法是函数返回新指针，让调用者接收。"
    },
    {
      "id": "ptr-013",
      "category": "C语言",
      "type": "text",
      "difficulty": 2,
      "tags": [
        "值传递",
        "形参副本"
      ],
      "question": "函数里写 `p = &a;` 修改了形参指针的指向，为什么调用者的指针没有变化？（答出本质）",
      "options": null,
      "answer": [
        "值传递",
        "副本"
      ],
      "explanation": "C 语言参数一律是**值传递**，传指针时复制的是指针本身的值，形参 p 是栈上的一个副本，它和实参指向同一块内存，但二者是两个独立变量。\n\n所以：通过 `*p` 改指向的内容，外部能看到（改的是同一块内存）；直接改 p 的指向，只动了副本，外部无感知。这是指针传参最容易答错的点。"
    },
    {
      "id": "pp-001",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "头文件保护",
        "条件编译"
      ],
      "question": "头文件里的 `#ifndef / #define / #endif` 宏守卫的作用是？",
      "options": [
        {
          "key": "A",
          "text": "防止头文件被重复包含导致的重复声明/定义"
        },
        {
          "key": "B",
          "text": "防止变量被修改"
        },
        {
          "key": "C",
          "text": "加快程序运行速度"
        },
        {
          "key": "D",
          "text": "声明全局变量"
        }
      ],
      "answer": "A",
      "explanation": "头文件被多个源文件层层 include 时，没有守卫会被展开多次，引发类型重定义错误。宏守卫保证同一编译单元内只展开一次。\n\n现代编译器也支持 `#pragma once`，写法更简洁，但宏守卫是标准 C、跨编译器通用。"
    },
    {
      "id": "pp-002",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "宏",
        "运算符优先级"
      ],
      "question": "`#define m(a,b) a*b`，则 `m(5+1, 6)` 的结果是？",
      "options": [
        {
          "key": "A",
          "text": "11"
        },
        {
          "key": "B",
          "text": "36"
        },
        {
          "key": "C",
          "text": "30"
        },
        {
          "key": "D",
          "text": "6"
        }
      ],
      "answer": "A",
      "explanation": "宏是**纯文本替换**，不做计算也不自动加括号，展开后是：\n\n```c\n5+1*6   // 按优先级 = 5+6 = 11\n```\n\n正确写法是给每个参数和整体都加括号：\n\n```c\n#define m(a,b) ((a)*(b))\n```\n\n这是宏定义笔试的头号考点。"
    },
    {
      "id": "pp-003",
      "category": "C语言",
      "type": "multiple",
      "difficulty": 2,
      "tags": [
        "define",
        "const",
        "对比"
      ],
      "question": "关于 #define 和 const，下列说法正确的有？",
      "options": [
        {
          "key": "A",
          "text": "define 常量在预处理后消失，不占运行期内存"
        },
        {
          "key": "B",
          "text": "const 变量有明确类型，编译器做类型检查"
        },
        {
          "key": "C",
          "text": "const 变量可在调试器中查看，define 无法调试"
        },
        {
          "key": "D",
          "text": "define 在预处理期做文本替换，没有类型检查"
        }
      ],
      "answer": [
        "A",
        "B",
        "C",
        "D"
      ],
      "explanation": "四项全部正确，是这对概念的标准对比维度。\n\n补充：C 语言里 const 变量仍是「只读变量」，不能用作数组维度（C++ 才可以）；工程上配置常量优先用 const/enum，需要跨类型通用或条件编译才用宏。"
    },
    {
      "id": "pp-004",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "include",
        "搜索路径"
      ],
      "question": "`#include <stdio.h>` 使用尖括号时，编译器的搜索顺序是？",
      "options": [
        {
          "key": "A",
          "text": "随机选择路径"
        },
        {
          "key": "B",
          "text": "先搜索桌面"
        },
        {
          "key": "C",
          "text": "先搜索当前文件所在目录"
        },
        {
          "key": "D",
          "text": "直接从系统/标准库路径搜索"
        }
      ],
      "answer": "D",
      "explanation": "尖括号用于系统头文件，只在编译器配置的标准库路径下找；双引号用于自定义头文件，先在当前目录找，找不到再回退到系统路径。\n\n规范：库头文件用 <>，自己工程的头文件用 \"\"，既能表达意图也略微节省搜索时间。"
    },
    {
      "id": "pp-005",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "编译过程",
        "链接"
      ],
      "question": "C 源码变成可执行文件的四个阶段，正确顺序是？",
      "options": [
        {
          "key": "A",
          "text": "汇编 → 编译 → 预处理 → 链接"
        },
        {
          "key": "B",
          "text": "编译 → 预处理 → 链接 → 汇编"
        },
        {
          "key": "C",
          "text": "预处理 → 链接 → 编译 → 汇编"
        },
        {
          "key": "D",
          "text": "预处理 → 编译 → 汇编 → 链接"
        }
      ],
      "answer": "D",
      "explanation": "各阶段产物：\n\n1. **预处理**：展开宏、处理 include 和条件编译、删注释，生成 .i\n2. **编译**：词法/语法/语义分析加优化，生成汇编 .s\n3. **汇编**：汇编代码转机器码，生成目标文件 .o\n4. **链接**：合并段、解析符号、重定位地址，生成可执行文件\n\n嵌入式开发中链接脚本（.ld）就在最后阶段决定各段放哪、内存怎么布局。"
    },
    {
      "id": "pp-006",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "宏",
        "副作用",
        "未定义行为"
      ],
      "question": "`#define sq(a) ((a)*(a))`，`int a = 5; int b = sq(a++);` 按常见编译器的实际行为，b 和 a 分别是？",
      "options": [
        {
          "key": "A",
          "text": "36，7"
        },
        {
          "key": "B",
          "text": "30，7"
        },
        {
          "key": "C",
          "text": "25，7"
        },
        {
          "key": "D",
          "text": "25，6"
        }
      ],
      "answer": "B",
      "explanation": "宏展开为 `((a++)*(a++))`：第一次取 5 后 a 变 6，第二次取 6 后 a 变 7，相乘 5×6=30。\n\n**重要陷阱**：C 标准规定两个序列点之间多次修改同一变量属于**未定义行为**，不同编译器/优化等级结果可能不同，这题考的是「带副作用的参数绝不能传进会重复求值的宏」，工程上应先 `int t = a++; b = t*t;`。"
    },
    {
      "id": "pp-007",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "字符串化",
        "#运算符"
      ],
      "question": "`#define STR(x) #x` 中，`STR(hello)` 预处理后展开成什么？",
      "options": [
        {
          "key": "A",
          "text": "hello 变量名"
        },
        {
          "key": "B",
          "text": "编译错误"
        },
        {
          "key": "C",
          "text": "字符串字面量 \"hello\""
        },
        {
          "key": "D",
          "text": "字符 'h'"
        }
      ],
      "answer": "C",
      "explanation": "`#` 是字符串化运算符，把宏参数字符串化，常用于调试日志：\n\n```c\n#define LOG(x) printf(#x \" = %d\\n\", x)\nint score = 90;\nLOG(score);   // 输出 score = 90\n```"
    },
    {
      "id": "pp-008",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "##运算符",
        "记号粘贴"
      ],
      "question": "`#define X(n) x##n` 中，`X(1)` 展开后是？",
      "options": [
        {
          "key": "A",
          "text": "字符串 \"x1\""
        },
        {
          "key": "B",
          "text": "标识符 x1"
        },
        {
          "key": "C",
          "text": "数字 1"
        },
        {
          "key": "D",
          "text": "x + 1"
        }
      ],
      "answer": "B",
      "explanation": "`##` 是记号粘贴（token pasting），把左右两个记号拼成一个标识符，常用于批量生成同规律的变量名或函数名。\n\n和 `#` 的区别：`#` 产出字符串，`##` 产出标识符。"
    },
    {
      "id": "pp-009",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "offsetof",
        "宏技巧"
      ],
      "question": "宏 `#define Offset(type, field) ((size_t)&(((type *)0)->field))` 的作用是？",
      "options": [
        {
          "key": "A",
          "text": "求字段在结构体中的字节偏移量"
        },
        {
          "key": "B",
          "text": "求整个结构体大小"
        },
        {
          "key": "C",
          "text": "执行一次空指针访问"
        },
        {
          "key": "D",
          "text": "求字段自身的大小"
        }
      ],
      "answer": "A",
      "explanation": "把 0 当作 type 结构体首地址，取字段地址得到的就是相对首地址的偏移，全程只在编译期做地址运算，不会真正解引用。\n\n标准库直接提供了 `<stddef.h>` 里的 offsetof；驱动和协议解析里手动定位寄存器/报文字段时常用这个思路。"
    },
    {
      "id": "pp-010",
      "category": "C语言",
      "type": "multiple",
      "difficulty": 2,
      "tags": [
        "宏函数",
        "内联函数"
      ],
      "question": "关于宏函数和内联函数，下列说法正确的有？",
      "options": [
        {
          "key": "A",
          "text": "宏参数可能被重复求值，内联函数参数只求值一次"
        },
        {
          "key": "B",
          "text": "内联函数是真正的函数，编译期做类型检查"
        },
        {
          "key": "C",
          "text": "宏在预处理期文本替换，没有类型检查"
        },
        {
          "key": "D",
          "text": "内联函数体应简短，复杂循环/递归会使编译器放弃内联"
        }
      ],
      "answer": [
        "A",
        "B",
        "C",
        "D"
      ],
      "explanation": "四项全部正确。现代 C 用 static inline 函数替代绝大多数函数式宏，既保留「省去调用开销」的好处，又有类型安全且没有宏的副作用问题；只有需要 #/##、可变参数文本操作时才用宏。"
    },
    {
      "id": "pp-011",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "static",
        "头文件"
      ],
      "question": "为什么不建议在头文件中定义（而非声明）static 变量？",
      "options": [
        {
          "key": "A",
          "text": "每个 include 它的 .c 都会生成一份独立副本，浪费内存且数据不共享"
        },
        {
          "key": "B",
          "text": "static 变量不能有初始值"
        },
        {
          "key": "C",
          "text": "会导致链接器找不到符号"
        },
        {
          "key": "D",
          "text": "语法不允许，编译报错"
        }
      ],
      "answer": "A",
      "explanation": "static 具有文件作用域，头文件被 N 个源文件包含就产生 N 个互不相干的副本，修改其中一个其他文件看不到，和「全局共享」的直觉相反，还白白占 RAM。\n\n正确做法：头文件 extern 声明，在唯一一个 .c 里定义。"
    },
    {
      "id": "fn-001",
      "category": "C++",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "虚析构函数",
        "内存泄漏"
      ],
      "question": "`Base *p = new Derived; delete p;` 若 Base 的析构函数不是虚函数，会发生什么？",
      "options": [
        {
          "key": "A",
          "text": "程序立即崩溃"
        },
        {
          "key": "B",
          "text": "只调用 Base 析构，Derived 的资源不释放，内存泄漏"
        },
        {
          "key": "C",
          "text": "子类和基类析构都正常调用"
        },
        {
          "key": "D",
          "text": "编译期直接报错"
        }
      ],
      "answer": "B",
      "explanation": "非虚析构按静态类型绑定，delete 时只看到 Base。把析构声明为 virtual 后，调用走虚表，先 Derived 析构再 Base 析构，资源完整释放。\n\n规则：**只要类可能被继承并用基类指针管理对象，析构函数就必须是虚函数**。"
    },
    {
      "id": "fn-002",
      "category": "C++",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "虚表",
        "开销"
      ],
      "question": "C++ 为什么不把所有类的析构函数默认设为虚函数？",
      "options": [
        {
          "key": "A",
          "text": "虚函数无法被重写"
        },
        {
          "key": "B",
          "text": "虚函数需要虚表和虚表指针，带来空间与间接调用开销，不被继承时纯属浪费"
        },
        {
          "key": "C",
          "text": "虚函数会导致对象无法创建"
        },
        {
          "key": "D",
          "text": "C++ 语法禁止普通类使用虚函数"
        }
      ],
      "answer": "B",
      "explanation": "一旦有虚函数，类要生成虚函数表，每个对象头部多一个虚表指针（64 位下 8 字节），大量小对象时开销显著。编译器默认非虚，把「是否需要多态」的决定权交给程序员。"
    },
    {
      "id": "fn-003",
      "category": "C++",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "重载",
        "重写"
      ],
      "question": "函数重载（overload）的核心特征是？",
      "options": [
        {
          "key": "A",
          "text": "同一作用域内函数名相同、参数列表不同，编译期确定调用"
        },
        {
          "key": "B",
          "text": "子类重新实现父类的虚函数"
        },
        {
          "key": "C",
          "text": "函数名不同但参数相同"
        },
        {
          "key": "D",
          "text": "运行期根据对象类型决定"
        }
      ],
      "answer": "A",
      "explanation": "重载看参数个数/类型/顺序，与返回值无关，属于静态多态；重写（override）是子类对父类虚函数的重新实现，属于运行期动态多态。\n\n面试常把这两个概念放一起考，要能区分。"
    },
    {
      "id": "fn-004",
      "category": "C++",
      "type": "multiple",
      "difficulty": 3,
      "tags": [
        "虚函数表",
        "动态绑定"
      ],
      "question": "关于虚函数表实现运行期多态的机制，下列说法正确的有？",
      "options": [
        {
          "key": "A",
          "text": "虚函数调用和普通函数开销完全相同"
        },
        {
          "key": "B",
          "text": "子类重写虚函数时，虚表中对应条目被替换为子类函数地址"
        },
        {
          "key": "C",
          "text": "含虚函数的类生成虚函数表，对象创建时携带指向虚表的指针"
        },
        {
          "key": "D",
          "text": "调用虚函数时通过虚表间接寻址，运行期才确定目标函数"
        }
      ],
      "answer": [
        "B",
        "C",
        "D"
      ],
      "explanation": "D 错：虚调用多一次内存间接寻址，且通常无法内联，有少量开销。\n\n构造函数内调用虚函数不会多态——此时子类部分尚未构造，虚表还指向当前类，这是一个经典陷阱。"
    },
    {
      "id": "fn-005",
      "category": "C++",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "构造函数"
      ],
      "question": "下列哪一项不属于构造函数？",
      "options": [
        {
          "key": "A",
          "text": "默认构造函数"
        },
        {
          "key": "B",
          "text": "移动构造函数"
        },
        {
          "key": "C",
          "text": "拷贝构造函数"
        },
        {
          "key": "D",
          "text": "析构函数"
        }
      ],
      "answer": "D",
      "explanation": "析构函数负责对象销毁，与构造方向相反。构造函数没有返回值、名字与类名相同；一旦自定义了带参构造，编译器不再自动生成无参默认构造，需要显式写 `= default`。"
    },
    {
      "id": "fn-006",
      "category": "C++",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "默认函数",
        "rule of zero"
      ],
      "question": "一个完全空的类，编译器默认**不会**自动生成的是？",
      "options": [
        {
          "key": "A",
          "text": "拷贝赋值运算符"
        },
        {
          "key": "B",
          "text": "拷贝构造函数"
        },
        {
          "key": "C",
          "text": "默认构造函数"
        },
        {
          "key": "D",
          "text": "虚析构函数"
        }
      ],
      "answer": "D",
      "explanation": "空类默认生成四个非虚成员：默认构造、拷贝构造、拷贝赋值、析构。需要虚函数、深拷贝等行为时必须自己声明，这也是「三五法则」的起点。"
    },
    {
      "id": "net-001",
      "category": "Linux",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "select",
        "IO多路复用"
      ],
      "question": "select 作为 IO 多路复用方案，其典型缺点不包括？",
      "options": [
        {
          "key": "A",
          "text": "每次调用都要把 fd 集合从用户态拷贝到内核态并线性遍历"
        },
        {
          "key": "B",
          "text": "fd 数量有 1024 上限"
        },
        {
          "key": "C",
          "text": "返回后用户仍需遍历全部 fd 找就绪项"
        },
        {
          "key": "D",
          "text": "无法监听任何 socket 描述符"
        }
      ],
      "answer": "D",
      "explanation": "D 明显错误，select 本来就是为监听 fd 而生。它的性能问题催生了 poll（去掉 1024 上限）和 epoll（事件驱动、红黑树+就绪链表、mmap 减少拷贝），这是 Linux 后端/嵌入式网络面试的高频对比链。"
    },
    {
      "id": "os-001",
      "category": "Linux",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "fork",
        "写时复制"
      ],
      "question": "调用 fork 创建子进程时，关于内存复制的说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "采用写时复制（COW），先共享页表和物理页，任一方写入时才复制该页"
        },
        {
          "key": "B",
          "text": "立即完整复制父进程的所有物理内存"
        },
        {
          "key": "C",
          "text": "子进程不继承任何父进程内存"
        },
        {
          "key": "D",
          "text": "父子进程共用同一个 PID"
        }
      ],
      "answer": "A",
      "explanation": "COW 让 fork 极轻量：页表项标记只读，发生写操作时触发缺页异常，内核才分配新物理页。\n\nfork 后父子进程返回值不同（父拿子 PID，子拿 0），PID 也不同；exec 加载新程序时再替换地址空间。"
    },
    {
      "id": "os-002",
      "category": "Linux",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "waitpid",
        "僵尸进程"
      ],
      "question": "waitpid 相比 wait 的关键能力是？",
      "options": [
        {
          "key": "A",
          "text": "可以指定等待某个 pid，并用 WNOHANG 实现非阻塞轮询"
        },
        {
          "key": "B",
          "text": "只能等待第一个子进程"
        },
        {
          "key": "C",
          "text": "不需要子进程退出就能返回退出码"
        },
        {
          "key": "D",
          "text": "可以替代 fork 创建进程"
        }
      ],
      "answer": "A",
      "explanation": "wait 阻塞等待任意一个子进程；waitpid 精度更高，配合 WNOHANG 子进程没退出立即返回 0，适合主循环里顺带回收。\n\n不回收退出的子进程会变成僵尸进程占用 PID 槽位，这是服务端面试必问的资源问题。"
    },
    {
      "id": "os-003",
      "category": "Linux",
      "type": "multiple",
      "difficulty": 3,
      "tags": [
        "epoll",
        "IO多路复用"
      ],
      "question": "epoll 相比 select/poll 的性能优势体现在？",
      "options": [
        {
          "key": "A",
          "text": "fd 通过 epoll_ctl 注册一次，不用每次等待都重新拷贝全部集合"
        },
        {
          "key": "B",
          "text": "没有 1024 描述符上限，只受进程 fd 上限约束"
        },
        {
          "key": "C",
          "text": "内核维护就绪链表，回调唤醒，返回的就是就绪 fd，无需遍历全部"
        },
        {
          "key": "D",
          "text": "单个连接、低并发场景下性能显著优于阻塞 IO"
        }
      ],
      "answer": [
        "A",
        "B",
        "C"
      ],
      "explanation": "D 错：连接数很少时 epoll 的事件机制反而比直接阻塞 IO 多一层复杂度，没有优势；epoll 赢在 C10K 高并发。\n\nET 边缘触发要配合非阻塞 IO 且一次读干净，LT 水平触发是默认模式，这个区别也是高频考点。"
    },
    {
      "id": "os-004",
      "category": "Linux",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "fseek",
        "ftell"
      ],
      "question": "执行 `fseek(f, 0, SEEK_END); long sz = ftell(f);` 后 sz 表示？",
      "options": [
        {
          "key": "A",
          "text": "文件总字节数"
        },
        {
          "key": "B",
          "text": "0"
        },
        {
          "key": "C",
          "text": "文件描述符编号"
        },
        {
          "key": "D",
          "text": "文件最后一个字符"
        }
      ],
      "answer": "A",
      "explanation": "SEEK_END 把位置指针移到文件尾，ftell 返回相对文件头的偏移，即文件长度。三个基准：SEEK_SET 头、SEEK_CUR 当前、SEEK_END 尾。\n\n注意二进制文件和文本模式下换行处理差异，跨平台算大小建议用二进制模式打开。"
    },
    {
      "id": "os-005",
      "category": "Linux",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "信号",
        "异步"
      ],
      "question": "通过 signal/sigaction 注册的处理函数，其执行方式是？",
      "options": [
        {
          "key": "A",
          "text": "进程收到信号时由内核异步打断当前流程执行，处理完再返回断点"
        },
        {
          "key": "B",
          "text": "仅在进程退出时执行"
        },
        {
          "key": "C",
          "text": "必须在 main 里手动调用"
        },
        {
          "key": "D",
          "text": "编译期执行一次"
        }
      ],
      "answer": "A",
      "explanation": "信号是软件中断，处理函数执行时机不可预测，因此内部只能调用 async-signal-safe 的函数（write、_exit 等），malloc、printf 都不安全。\n\n工程上推荐 sigaction 而非 signal，语义更明确，还能获取 siginfo_t（如 SIGCHLD 知道是谁退出）。"
    },
    {
      "id": "oop-001",
      "category": "C++",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "三大特征"
      ],
      "question": "下列哪一项不属于面向对象的三大基本特征？",
      "options": [
        {
          "key": "A",
          "text": "多态"
        },
        {
          "key": "B",
          "text": "抽象"
        },
        {
          "key": "C",
          "text": "封装"
        },
        {
          "key": "D",
          "text": "继承"
        }
      ],
      "answer": "B",
      "explanation": "三大特征是封装、继承、多态。抽象是实现封装和接口设计的手段（抽象类/纯虚函数），但不在三特征之列。"
    },
    {
      "id": "oop-002",
      "category": "C++",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "继承方式",
        "访问控制"
      ],
      "question": "采用 private 继承时，基类的 public 成员在派生类内部的访问属性变成？",
      "options": [
        {
          "key": "A",
          "text": "private"
        },
        {
          "key": "B",
          "text": "不可见"
        },
        {
          "key": "C",
          "text": "protected"
        },
        {
          "key": "D",
          "text": "public"
        }
      ],
      "answer": "A",
      "explanation": "继承方式会对成员做降级：private 继承把基类 public/protected 全部降为 private；protected 继承把 public 降为 protected。\n\n组合（has-a）优先于 private 继承，现代 C++ 设计里 private 继承用得很少。"
    },
    {
      "id": "oop-003",
      "category": "C++",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "访问控制",
        "private"
      ],
      "question": "无论哪种继承方式，派生类成员函数能否直接访问基类的 private 成员？",
      "options": [
        {
          "key": "A",
          "text": "不能，private 对子类不可见，可通过 protected/友元开放"
        },
        {
          "key": "B",
          "text": "能，子类拥有全部基类成员"
        },
        {
          "key": "C",
          "text": "加 virtual 关键字就能访问"
        },
        {
          "key": "D",
          "text": "只有 public 继承才能访问"
        }
      ],
      "answer": "A",
      "explanation": "private 是编译器层面的访问控制，子类对象内存里确实包含这部分数据，但语法上无权访问。想让子类用又不让外部访问，应该用 protected。"
    },
    {
      "id": "oop-004",
      "category": "C++",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "深浅拷贝",
        "double free"
      ],
      "question": "类里含有堆内存指针，使用编译器默认的拷贝构造（浅拷贝），最典型的后果是？",
      "options": [
        {
          "key": "A",
          "text": "两个对象的指针指向同一块堆内存，析构时重复释放（double free）"
        },
        {
          "key": "B",
          "text": "自动分配两块独立内存，安全"
        },
        {
          "key": "C",
          "text": "编译报错"
        },
        {
          "key": "D",
          "text": "指针自动置空"
        }
      ],
      "answer": "A",
      "explanation": "浅拷贝只复制指针值，不复制指向的资源。一个对象释放后另一个持有悬空指针，且最终 double free。\n\n解决：自定义拷贝构造和赋值运算符做深拷贝（Rule of Three），或者用 RAII 容器（string/vector）从根上避免手写。"
    },
    {
      "id": "oop-005",
      "category": "C++",
      "type": "multiple",
      "difficulty": 3,
      "tags": [
        "虚函数",
        "语法限制"
      ],
      "question": "下列哪些函数不能声明为虚函数？",
      "options": [
        {
          "key": "A",
          "text": "友元函数"
        },
        {
          "key": "B",
          "text": "普通非成员函数"
        },
        {
          "key": "C",
          "text": "静态成员函数"
        },
        {
          "key": "D",
          "text": "构造函数"
        }
      ],
      "answer": [
        "A",
        "B",
        "C",
        "D"
      ],
      "explanation": "构造时虚表尚未建立，构造函数不能虚；静态函数属于类不属于对象、没有 this，无法动态绑定；非成员函数和友元没有继承关系，虚函数没有意义。\n\n析构函数可以且经常需要是虚函数，别和构造记混。"
    },
    {
      "id": "oop-006",
      "category": "C++",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "vector",
        "容器"
      ],
      "question": "关于 vector 的底层结构和性能特征，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "红黑树，查找 O(log n)"
        },
        {
          "key": "B",
          "text": "哈希表，平均 O(1)"
        },
        {
          "key": "C",
          "text": "双向链表，不支持随机访问"
        },
        {
          "key": "D",
          "text": "连续动态数组，随机访问 O(1)，中间插入/删除 O(n)"
        }
      ],
      "answer": "D",
      "explanation": "vector 内存连续，缓存友好，尾部 push_back 均摊 O(1)；中间插删要搬移元素。频繁中间操作用 list，频繁按键查找用 map/unordered_map，按数据访问模式选容器。"
    },
    {
      "id": "oop-007",
      "category": "C++",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "迭代器失效",
        "扩容"
      ],
      "question": "push_back 触发 vector 重新分配内存后，之前拿到的迭代器会怎样？",
      "options": [
        {
          "key": "A",
          "text": "引用和指针不受影响"
        },
        {
          "key": "B",
          "text": "全部失效，指向的旧内存已被释放"
        },
        {
          "key": "C",
          "text": "全部继续有效"
        },
        {
          "key": "D",
          "text": "只有 begin 失效"
        }
      ],
      "answer": "B",
      "explanation": "扩容会申请新空间、搬移元素、释放旧空间，所有指向旧空间的迭代器、引用、指针全部失效。\n\n已知元素数量时先 reserve 一次，可避免反复扩容和失效问题。"
    },
    {
      "id": "oop-008",
      "category": "C++",
      "type": "multiple",
      "difficulty": 3,
      "tags": [
        "map",
        "unordered_map"
      ],
      "question": "关于 map 和 unordered_map，下列说法正确的有？",
      "options": [
        {
          "key": "A",
          "text": "哈希冲突严重时 unordered_map 退化到 O(n)"
        },
        {
          "key": "B",
          "text": "map 允许插入重复的 key"
        },
        {
          "key": "C",
          "text": "map 底层红黑树，key 有序，增删查 O(log n)"
        },
        {
          "key": "D",
          "text": "unordered_map 底层哈希表，平均 O(1)，遍历无序"
        }
      ],
      "answer": [
        "A",
        "C",
        "D"
      ],
      "explanation": "C 错：map 的 key 唯一，重复插入会失败/覆盖，允许重复键的是 multimap。\n\n需要有序遍历或稳定最坏延迟选 map；追求平均吞吐且 key 有好的哈希函数选 unordered_map，嵌入式实时场景要警惕哈希扩容的不确定延迟。"
    },
    {
      "id": "algo-001",
      "category": "算法",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "数组",
        "链表"
      ],
      "question": "场景：需要频繁按下标随机访问、很少插入删除，且希望缓存友好，应该选？",
      "options": [
        {
          "key": "A",
          "text": "数组（连续内存）"
        },
        {
          "key": "B",
          "text": "单链表"
        },
        {
          "key": "C",
          "text": "双向链表"
        },
        {
          "key": "D",
          "text": "哈希表"
        }
      ],
      "answer": "A",
      "explanation": "数组随机访问 O(1)、内存连续对 CPU 缓存友好；链表插入删除 O(1) 但访问 O(n)，且每个节点额外存指针，嵌入式 RAM 紧张时开销明显。\n\n选数据结构先看主要操作是「查」还是「改」，再看内存约束。"
    },
    {
      "id": "algo-002",
      "category": "算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "快慢指针",
        "链表环"
      ],
      "question": "不借助额外存储，判断单链表是否有环，经典方法是？",
      "options": [
        {
          "key": "A",
          "text": "快慢指针（Floyd 判圈），快指针走 2 步慢指针走 1 步，相遇即有环"
        },
        {
          "key": "B",
          "text": "给每个节点加 visited 标记"
        },
        {
          "key": "C",
          "text": "反转链表"
        },
        {
          "key": "D",
          "text": "遍历到 NULL 即可判断"
        }
      ],
      "answer": "A",
      "explanation": "有环时快指针必然在环内追上慢指针，时间 O(n)、空间 O(1)。进一步：相遇点到环入口的距离等于头节点到环入口的距离，可定位环入口；环长度靠相遇后快指针单独走一圈计数。"
    },
    {
      "id": "algo-003",
      "category": "算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "哈希",
        "两数之和"
      ],
      "question": "无序数组中找两个数之和等于 target，时间复杂度最优的方法是？",
      "options": [
        {
          "key": "A",
          "text": "双重循环枚举，O(n²)"
        },
        {
          "key": "B",
          "text": "排序后双指针，O(n log n)"
        },
        {
          "key": "C",
          "text": "二分查找，O(n log n)"
        },
        {
          "key": "D",
          "text": "哈希表存已遍历值，O(n)"
        }
      ],
      "answer": "D",
      "explanation": "每到一个元素 x，查 target-x 是否在哈希表里，在就命中，不在就存入 x，一次遍历完成。\n\n代价是 O(n) 空间，属于空间换时间；内存极度受限的 MCU 场景可能退回 O(n²) 暴力省内存。"
    },
    {
      "id": "algo-004",
      "category": "算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "双指针",
        "三数之和"
      ],
      "question": "三数之和为 0 且要求结果去重，标准解法是？",
      "options": [
        {
          "key": "A",
          "text": "三重循环，O(n³)"
        },
        {
          "key": "B",
          "text": "单个哈希表，O(n)"
        },
        {
          "key": "C",
          "text": "递归枚举，O(2ⁿ)"
        },
        {
          "key": "D",
          "text": "排序后固定一个数，再用左右双指针，O(n²)"
        }
      ],
      "answer": "D",
      "explanation": "排序让相同值相邻，方便跳过重复；内层双指针根据当前和与 0 的大小关系收缩。\n\n去重是这题真正的难点：固定位、左指针、右指针三处都要跳过相邻重复值，面试手写时要主动说明。"
    },
    {
      "id": "algo-005",
      "category": "算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "滑动窗口"
      ],
      "question": "求满足和 ≥ target 的最短连续子数组，滑动窗口的时间复杂度是？",
      "options": [
        {
          "key": "A",
          "text": "O(log n)"
        },
        {
          "key": "B",
          "text": "O(n²)"
        },
        {
          "key": "C",
          "text": "O(n)，每个元素最多进、出窗口各一次"
        },
        {
          "key": "D",
          "text": "O(n log n)"
        }
      ],
      "answer": "C",
      "explanation": "右指针扩张累加，满足条件后左指针不断收缩并更新最小长度，看似两层循环实际总操作 O(n)。\n\n滑动窗口适用于「连续子数组/子串 + 单调性」的题，正数数组才有单调性，含负数要换前缀和。"
    },
    {
      "id": "algo-006",
      "category": "算法",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "Kadane",
        "动态规划"
      ],
      "question": "最大子数组和的 Kadane（DP）算法，状态转移的核心选择是？",
      "options": [
        {
          "key": "A",
          "text": "全部元素求和"
        },
        {
          "key": "B",
          "text": "每步在「从当前元素重新开始」和「接上前面的最大和」之间取较大值"
        },
        {
          "key": "C",
          "text": "把所有正数累加"
        },
        {
          "key": "D",
          "text": "排序后取最大元素"
        }
      ],
      "answer": "B",
      "explanation": "转移式：\n\n```c\ncur = max(nums[i], cur + nums[i]);\nbest = max(best, cur);\n```\n\n前面的和已经是负数时，接上只会拖累当前元素，不如重新起一个子数组，这是理解 DP「无后效性」的经典入门题。"
    },
    {
      "id": "algo-007",
      "category": "算法",
      "type": "multiple",
      "difficulty": 1,
      "tags": [
        "排序",
        "复杂度"
      ],
      "question": "下列平均时间复杂度为 O(n log n) 的排序有？",
      "options": [
        {
          "key": "A",
          "text": "归并排序"
        },
        {
          "key": "B",
          "text": "堆排序"
        },
        {
          "key": "C",
          "text": "快速排序"
        },
        {
          "key": "D",
          "text": "冒泡排序"
        }
      ],
      "answer": [
        "A",
        "B",
        "C"
      ],
      "explanation": "冒泡、插入、选择都是 O(n²)。注意快排最坏退化到 O(n²)（已有序+固定基准），归并和堆排最坏仍是 O(n log n)。"
    },
    {
      "id": "algo-008",
      "category": "算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "稳定排序"
      ],
      "question": "下列属于稳定排序（相等元素相对顺序不变）的是？",
      "options": [
        {
          "key": "A",
          "text": "堆排序"
        },
        {
          "key": "B",
          "text": "选择排序"
        },
        {
          "key": "C",
          "text": "快速排序"
        },
        {
          "key": "D",
          "text": "归并排序"
        }
      ],
      "answer": "D",
      "explanation": "归并在合并时相等元素先取左侧，天然稳定；快排交换、堆排序调整、选择排序交换都可能改变相等元素顺序。\n\n工程意义：多关键字排序（先按成绩再按姓名）时稳定性保证前一轮排序结果不被破坏。"
    },
    {
      "id": "algo-009",
      "category": "算法",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "栈",
        "括号匹配"
      ],
      "question": "判断括号字符串是否有效（正确嵌套配对），最适合的数据结构是？",
      "options": [
        {
          "key": "A",
          "text": "二叉树"
        },
        {
          "key": "B",
          "text": "栈，左括号入栈，右括号匹配栈顶"
        },
        {
          "key": "C",
          "text": "队列"
        },
        {
          "key": "D",
          "text": "单向链表"
        }
      ],
      "answer": "B",
      "explanation": "最近打开的括号要最先闭合，正是后进先出。最终栈为空且中途无失配才有效。函数调用栈、中断嵌套保存现场本质也是同一个结构。"
    },
    {
      "id": "algo-010",
      "category": "算法",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "二叉树",
        "遍历"
      ],
      "question": "二叉树的前序（先序）遍历，节点访问顺序是？",
      "options": [
        {
          "key": "A",
          "text": "按层从左到右"
        },
        {
          "key": "B",
          "text": "根 → 左 → 右"
        },
        {
          "key": "C",
          "text": "左 → 右 → 根"
        },
        {
          "key": "D",
          "text": "左 → 根 → 右"
        }
      ],
      "answer": "B",
      "explanation": "三种深度遍历只差根的位置：前序根左右、中序左根右、后序左右根；层序遍历靠队列实现。\n\nBST 的中序遍历得到有序序列，这是常考性质；递归写法本质是函数调用栈，可用显式栈改迭代。"
    },
    {
      "id": "algo-011",
      "category": "算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "二分查找"
      ],
      "question": "二分查找能够成立的前提条件是？",
      "options": [
        {
          "key": "A",
          "text": "数据有序且支持 O(1) 随机访问（数组）"
        },
        {
          "key": "B",
          "text": "必须用链表存储"
        },
        {
          "key": "C",
          "text": "数据量足够大即可"
        },
        {
          "key": "D",
          "text": "数据可以无序"
        }
      ],
      "answer": "A",
      "explanation": "每次比较后靠有序性排除一半区间，O(log n)。链表虽然有序但取中间节点 O(n)，二分退化成 O(n log n)，没有意义。\n\n嵌入式常考：在有序寄存器表/查找表里定位，以及防 mid 溢出写 `left + (right-left)/2`。"
    },
    {
      "id": "algo-012",
      "category": "算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "双指针",
        "原地算法"
      ],
      "question": "用快慢双指针原地移除数组中所有等于 val 的元素，额外空间复杂度是？",
      "options": [
        {
          "key": "A",
          "text": "O(1)"
        },
        {
          "key": "B",
          "text": "O(n²)"
        },
        {
          "key": "C",
          "text": "O(n)"
        },
        {
          "key": "D",
          "text": "O(log n)"
        }
      ],
      "answer": "A",
      "explanation": "慢指针指向待写入位置，快指针扫描，遇到非 val 就覆盖到慢指针位置并前进，返回慢指针即新长度。\n\n原地算法在 RAM 受限的嵌入式场景特别有价值，不用开第二块缓冲区。"
    },
    {
      "id": "algo-013",
      "category": "算法",
      "type": "text",
      "difficulty": 1,
      "tags": [
        "递归"
      ],
      "question": "写一个递归函数之前，必须先想清楚哪三件事？",
      "options": null,
      "answer": [
        "终止条件",
        "返回值",
        "递归逻辑"
      ],
      "explanation": "递归三要素：\n\n1. **终止条件**：什么时候直接返回，缺了就无限递归栈溢出\n2. **返回值含义**：递归函数给上层返回什么\n3. **单层逻辑**：当前层做什么、如何用更小规模的子问题结果\n\n嵌入式里递归深度不可控，RTOS 任务栈又小，能用迭代/显式栈替代通常更安全。"
    },
    {
      "id": "algo-014",
      "category": "算法",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "插入排序"
      ],
      "question": "直接插入排序最好情况能达到 O(n)，前提是数据？",
      "options": [
        {
          "key": "A",
          "text": "全部相等且逆序"
        },
        {
          "key": "B",
          "text": "已经基本有序，每个元素只比较一次就找到位置"
        },
        {
          "key": "C",
          "text": "完全逆序"
        },
        {
          "key": "D",
          "text": "随机排列"
        }
      ],
      "answer": "B",
      "explanation": "插入排序对近乎有序的数据非常高效，这也是它和希尔排序、快排小分区配合的原因。平均和最坏都是 O(n²)，空间 O(1)，稳定。"
    },
    {
      "id": "algo-015",
      "category": "算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "希尔排序"
      ],
      "question": "希尔排序的核心思想是？",
      "options": [
        {
          "key": "A",
          "text": "按增量 h 把数组分组做插入排序，逐步把 h 缩小到 1"
        },
        {
          "key": "B",
          "text": "选基准两侧交换"
        },
        {
          "key": "C",
          "text": "构建大顶堆"
        },
        {
          "key": "D",
          "text": "递归分治再合并"
        }
      ],
      "answer": "A",
      "explanation": "先用较大增量让元素大步移动、形成宏观有序，再缩小增量细化，最后 h=1 时已经接近有序，插入排序代价很小。平均约 O(n^1.3)，不稳定。"
    },
    {
      "id": "algo-016",
      "category": "算法",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "冒泡排序"
      ],
      "question": "冒泡排序执行完一轮相邻比较交换后，效果是？",
      "options": [
        {
          "key": "A",
          "text": "数组逆序"
        },
        {
          "key": "B",
          "text": "最小值到了中间"
        },
        {
          "key": "C",
          "text": "整个数组立即有序"
        },
        {
          "key": "D",
          "text": "当前未排序部分的最大值被交换到末尾"
        }
      ],
      "answer": "D",
      "explanation": "每轮把最大值「冒泡」到尾部，n-1 轮完成。加标志位后若一轮无交换可提前结束，最好 O(n)。稳定但平均 O(n²)，工程上很少直接用。"
    },
    {
      "id": "algo-017",
      "category": "算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "快速排序",
        "退化"
      ],
      "question": "快速排序最坏退化到 O(n²)，典型发生在？",
      "options": [
        {
          "key": "A",
          "text": "数据随机分布"
        },
        {
          "key": "B",
          "text": "每次选到的基准都是当前最大或最小值，分区极不均衡"
        },
        {
          "key": "C",
          "text": "三数取中选基准"
        },
        {
          "key": "D",
          "text": "随机选择基准"
        }
      ],
      "answer": "B",
      "explanation": "已排序数组且固定选首元素做基准就是最坏场景，递归深度变 n。随机选基准或三数取中可把最坏概率降到极低。快排平均 O(n log n)，不稳定。"
    },
    {
      "id": "algo-018",
      "category": "算法",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "选择排序"
      ],
      "question": "直接选择排序每一轮的动作是？",
      "options": [
        {
          "key": "A",
          "text": "在未排序部分找最小值，与当前位置交换"
        },
        {
          "key": "B",
          "text": "构建堆"
        },
        {
          "key": "C",
          "text": "二分插入元素"
        },
        {
          "key": "D",
          "text": "相邻元素两两交换"
        }
      ],
      "answer": "A",
      "explanation": "无论数据如何比较次数都 O(n²)，但交换次数最多 n-1 次，适合交换代价高的场景。不稳定，O(1) 空间。"
    },
    {
      "id": "algo-019",
      "category": "算法",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "堆排序"
      ],
      "question": "堆排序依赖的结构和复杂度是？",
      "options": [
        {
          "key": "A",
          "text": "用数组表示的完全二叉树（大顶堆），O(n log n) 且 O(1) 辅助空间"
        },
        {
          "key": "B",
          "text": "栈，O(n log n)"
        },
        {
          "key": "C",
          "text": "哈希表，O(n)"
        },
        {
          "key": "D",
          "text": "链表，O(n²)"
        }
      ],
      "answer": "A",
      "explanation": "先建大顶堆，再反复把堆顶（最大值）与末尾交换并下沉调整。最坏也是 O(n log n)，但跳跃式访问缓存不友好，实际常比快排慢；优先队列底层就是堆。"
    },
    {
      "id": "algo-020",
      "category": "算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "归并排序"
      ],
      "question": "关于归并排序的特点，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "最坏 O(n²)"
        },
        {
          "key": "B",
          "text": "分治递归拆分再有序合并，稳定，O(n log n)，需 O(n) 辅助空间"
        },
        {
          "key": "C",
          "text": "不稳定"
        },
        {
          "key": "D",
          "text": "原地排序，O(1) 空间"
        }
      ],
      "answer": "B",
      "explanation": "归并最坏仍 O(n log n) 且稳定，代价是 O(n) 额外内存。外部排序（数据大于内存）主要靠它；链表归并可以省掉额外数组空间。"
    },
    {
      "id": "algo-021",
      "category": "算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "循环队列"
      ],
      "question": "循环队列牺牲一个存储单元来区分满和空，判满条件是？",
      "options": [
        {
          "key": "A",
          "text": "(rear + 1) % n == front"
        },
        {
          "key": "B",
          "text": "front == 0"
        },
        {
          "key": "C",
          "text": "rear == front"
        },
        {
          "key": "D",
          "text": "rear == n"
        }
      ],
      "answer": "A",
      "explanation": "rear==front 被用来表示空，所以满时 rear 只能走到 front 的前一格，取模实现环形回绕。也可以用额外计数或标志位实现不浪费单元的版本。"
    },
    {
      "id": "algo-022",
      "category": "算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "循环队列"
      ],
      "question": "循环队列中当前元素个数的计算公式是？",
      "options": [
        {
          "key": "A",
          "text": "n"
        },
        {
          "key": "B",
          "text": "rear - front"
        },
        {
          "key": "C",
          "text": "(rear - front + n) % n"
        },
        {
          "key": "D",
          "text": "rear + front"
        }
      ],
      "answer": "C",
      "explanation": "加 n 防止 rear 回绕后小于 front 出现负数，再取模。环形缓冲区（串口 DMA 收发、音频流）用的就是这套索引。"
    },
    {
      "id": "algo-023",
      "category": "算法",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "队列"
      ],
      "question": "队列最基本的特征是？",
      "options": [
        {
          "key": "A",
          "text": "后进先出 LIFO"
        },
        {
          "key": "B",
          "text": "随机访问"
        },
        {
          "key": "C",
          "text": "先进先出 FIFO"
        },
        {
          "key": "D",
          "text": "按优先级出"
        }
      ],
      "answer": "C",
      "explanation": "栈是后进先出，队列是先进先出。任务就绪队列、消息队列、数据字节流缓冲都靠队列维持顺序。"
    },
    {
      "id": "algo-024",
      "category": "算法",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "双端队列"
      ],
      "question": "双端队列（deque）的含义是？",
      "options": [
        {
          "key": "A",
          "text": "元素按优先级自动排序"
        },
        {
          "key": "B",
          "text": "队头和队尾都可以进行插入和删除"
        },
        {
          "key": "C",
          "text": "容量固定不可扩"
        },
        {
          "key": "D",
          "text": "只能从一端操作"
        }
      ],
      "answer": "B",
      "explanation": "deque 同时支持栈和队列的用法，受限双端队列还能模拟栈/队列。滑动窗口最大值这类题常用单调双端队列 O(n) 解决。"
    },
    {
      "id": "algo-025",
      "category": "算法",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "二叉搜索树"
      ],
      "question": "对二叉搜索树（BST）做中序遍历，得到的序列是？",
      "options": [
        {
          "key": "A",
          "text": "按 key 升序排列的有序序列"
        },
        {
          "key": "B",
          "text": "层序"
        },
        {
          "key": "C",
          "text": "逆序"
        },
        {
          "key": "D",
          "text": "随机顺序"
        }
      ],
      "answer": "A",
      "explanation": "BST 定义就是左子树都小于根、右子树都大于根，中序「左根右」正好输出有序结果。树退化成链表时查找变 O(n)，所以需要 AVL/红黑树维持平衡。"
    },
    {
      "id": "algo-026",
      "category": "算法",
      "type": "multiple",
      "difficulty": 3,
      "tags": [
        "AVL",
        "平衡树"
      ],
      "question": "关于 AVL 平衡二叉树，下列说法正确的有？",
      "options": [
        {
          "key": "A",
          "text": "左右子树本身也都是 AVL 树"
        },
        {
          "key": "B",
          "text": "查找稳定在 O(log n)"
        },
        {
          "key": "C",
          "text": "插入/删除后可能需要单旋或双旋恢复平衡"
        },
        {
          "key": "D",
          "text": "任意节点左右子树高度差不超过 1"
        }
      ],
      "answer": [
        "A",
        "B",
        "C",
        "D"
      ],
      "explanation": "AVL 用严格平衡保证查询快，但维护平衡的旋转代价高；红黑树放宽到近似平衡，插入旋转更少，因此 Linux 内核（CFS 调度、内存管理）大量用红黑树。"
    },
    {
      "id": "os-006",
      "category": "操作系统",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "进程",
        "线程"
      ],
      "question": "同一进程内的多个线程，它们共享和独有的分别是？",
      "options": [
        {
          "key": "A",
          "text": "连栈都共享"
        },
        {
          "key": "B",
          "text": "所有资源都独有"
        },
        {
          "key": "C",
          "text": "共享地址空间、全局变量、文件描述符；各自独有栈和寄存器上下文"
        },
        {
          "key": "D",
          "text": "全局变量独有，栈共享"
        }
      ],
      "answer": "C",
      "explanation": "线程轻量的根源就是共享进程的大部分资源，只保留自己的栈、线程局部存储和寄存器。\n\n**陷阱**：共享意味着全局变量、堆数据的并发访问必须加锁；栈是独有的，所以局部变量天然线程安全。"
    },
    {
      "id": "os-007",
      "category": "操作系统",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "协程"
      ],
      "question": "协程相比内核线程，最突出的特点是？",
      "options": [
        {
          "key": "A",
          "text": "由内核抢占式调度"
        },
        {
          "key": "B",
          "text": "拥有独立进程地址空间"
        },
        {
          "key": "C",
          "text": "用户态协作式调度，没有内核态切换开销，非抢占，上下文切换极快"
        },
        {
          "key": "D",
          "text": "天然并行利用多核"
        }
      ],
      "answer": "C",
      "explanation": "协程靠主动让出执行权切换，一个线程内同一时刻只有一个协程在跑，不需要锁。\n\n缺点是一个协程阻塞会卡住整个线程，且单线程内不能利用多核；高并发 IO 框架（Go goroutine、Python asyncio）都基于这个思路。"
    },
    {
      "id": "os-008",
      "category": "操作系统",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "vfork",
        "fork"
      ],
      "question": "vfork 和 fork 的关键区别是？",
      "options": [
        {
          "key": "A",
          "text": "vfork 不复制 PID"
        },
        {
          "key": "B",
          "text": "vfork 创建的是线程"
        },
        {
          "key": "C",
          "text": "vfork 子进程共享父进程地址空间，且保证子进程先运行直到调用 exec 或 _exit"
        },
        {
          "key": "D",
          "text": "两者完全等价"
        }
      ],
      "answer": "C",
      "explanation": "vfork 设计目的就是子进程马上 exec 加载新程序，复制地址空间纯属浪费，所以直接共享并阻塞父进程。\n\n现代 fork 加 COW 后 vfork 已很少用，且子进程里乱改父进程数据非常危险，新代码基本不用。"
    },
    {
      "id": "os-009",
      "category": "操作系统",
      "type": "multiple",
      "difficulty": 1,
      "tags": [
        "进程状态"
      ],
      "question": "经典进程五状态模型包含哪些？",
      "options": [
        {
          "key": "A",
          "text": "创建"
        },
        {
          "key": "B",
          "text": "就绪"
        },
        {
          "key": "C",
          "text": "执行"
        },
        {
          "key": "D",
          "text": "终止"
        },
        {
          "key": "E",
          "text": "阻塞"
        }
      ],
      "answer": [
        "A",
        "B",
        "C",
        "D",
        "E"
      ],
      "explanation": "状态转换：就绪→执行靠调度，执行→就绪靠时间片用完，执行→阻塞靠 IO/等待请求，阻塞→就绪靠事件完成。\n\n注意阻塞是主动的、不能直接从阻塞到执行，必须先回到就绪再被调度。"
    },
    {
      "id": "os-010",
      "category": "操作系统",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "共享内存",
        "IPC"
      ],
      "question": "共享内存为什么是速度最快的进程间通信方式？",
      "options": [
        {
          "key": "A",
          "text": "数据压缩后传输"
        },
        {
          "key": "B",
          "text": "内核帮忙做了两次缓冲拷贝"
        },
        {
          "key": "C",
          "text": "走网络协议栈传输"
        },
        {
          "key": "D",
          "text": "多个进程把同一块物理内存映射到各自地址空间，读写不经过内核、没有数据拷贝"
        }
      ],
      "answer": "D",
      "explanation": "管道、消息队列都要经过内核缓冲区复制，共享内存进程直接 load/store 同一块物理页。\n\n**陷阱**：共享内存本身不提供同步，一个进程写时另一个可能读到半成品，必须配合信号量/互斥锁/信号使用。"
    },
    {
      "id": "os-011",
      "category": "操作系统",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "僵尸进程"
      ],
      "question": "僵尸进程是怎么产生的？",
      "options": [
        {
          "key": "A",
          "text": "父进程先于子进程退出"
        },
        {
          "key": "B",
          "text": "子进程退出后，父进程没有调用 wait/waitpid 回收，退出描述符一直保留"
        },
        {
          "key": "C",
          "text": "进程被 SIGKILL 杀死"
        },
        {
          "key": "D",
          "text": "进程占用 CPU 过高"
        }
      ],
      "answer": "B",
      "explanation": "子进程退出后内核保留它的退出码和少量信息等父进程来取，父进程不回收就一直是 Z 状态。\n\n危害：僵尸进程占用 PID 槽位，大量堆积会导致无法创建新进程。它本身不占内存，kill 不掉，只能让它爹回收，或者杀掉父进程让 init 接管。"
    },
    {
      "id": "os-012",
      "category": "操作系统",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "孤儿进程"
      ],
      "question": "孤儿进程指的是？",
      "options": [
        {
          "key": "A",
          "text": "没有终端的进程"
        },
        {
          "key": "B",
          "text": "父进程先退出，子进程还在运行，被 1 号 init 进程收养"
        },
        {
          "key": "C",
          "text": "后台运行的进程"
        },
        {
          "key": "D",
          "text": "子进程退出后没人回收"
        }
      ],
      "answer": "B",
      "explanation": "孤儿进程是正常现象，init/systemd 收养后会自动 wait 回收，不会变成僵尸。\n\n守护进程的实现就是故意 fork 后让父进程退出，再 setsid 脱离终端，本质上主动成为孤儿进程。"
    },
    {
      "id": "os-013",
      "category": "操作系统",
      "type": "multiple",
      "difficulty": 3,
      "tags": [
        "死锁"
      ],
      "question": "死锁产生的四个必要条件是？",
      "options": [
        {
          "key": "A",
          "text": "环路等待条件"
        },
        {
          "key": "B",
          "text": "请求并保持条件"
        },
        {
          "key": "C",
          "text": "互斥条件"
        },
        {
          "key": "D",
          "text": "不可剥夺条件"
        }
      ],
      "answer": [
        "A",
        "B",
        "C",
        "D"
      ],
      "explanation": "四个条件缺一不可，所以破坏任意一个即可预防：\n\n- 一次性申请全部资源 → 破坏请求保持\n- 申请不到就释放已占有资源 → 破坏不可剥夺\n- 资源按序号有序申请 → 破坏环路等待\n\n面试常让现场写两个锁顺序相反导致死锁的例子并给修复方案。"
    },
    {
      "id": "os-014",
      "category": "操作系统",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "加锁",
        "单核"
      ],
      "question": "单核 CPU 上写多线程程序，共享数据还需要加锁吗？",
      "options": [
        {
          "key": "A",
          "text": "需要，时间片切换可能在多条指令中间打断线程，共享数据仍会处于不一致状态"
        },
        {
          "key": "B",
          "text": "不需要，单核不存在真正并行"
        },
        {
          "key": "C",
          "text": "只有中断里才需要"
        },
        {
          "key": "D",
          "text": "加锁会导致单核死锁所以不能加"
        }
      ],
      "answer": "A",
      "explanation": "线程在任意指令边界都可能被调度器切走，比如 count++ 读-改-写三步只做了一半，另一个线程就会读到错误值。\n\n锁在单核上的意义主要是保证临界区不被切换/中断打断；RTOS 里还会用到关调度、关中断这类更轻的保护。"
    },
    {
      "id": "os-015",
      "category": "操作系统",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "读写锁"
      ],
      "question": "读写锁相比普通互斥锁，优势在于？",
      "options": [
        {
          "key": "A",
          "text": "多个读者可以并发持有，写者独占，读多写少场景并发度高"
        },
        {
          "key": "B",
          "text": "完全不需要同步"
        },
        {
          "key": "C",
          "text": "写者也能并发"
        },
        {
          "key": "D",
          "text": "任何场景都比互斥锁快"
        }
      ],
      "answer": "A",
      "explanation": "读不修改数据所以可共享，写必须排他且等待所有读者退出。\n\n写少的配置表、路由表用读写锁收益明显；读写各半时锁自身开销可能比 mutex 还大，按实际比例选。"
    },
    {
      "id": "os-016",
      "category": "操作系统",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "信号量",
        "PV操作"
      ],
      "question": "二值/计数信号量的 P 操作（wait/down）执行什么？",
      "options": [
        {
          "key": "A",
          "text": "什么都不做"
        },
        {
          "key": "B",
          "text": "直接唤醒所有线程"
        },
        {
          "key": "C",
          "text": "计数加 1 并唤醒等待者"
        },
        {
          "key": "D",
          "text": "计数减 1；减完小于 0（或原值为 0）则阻塞等待"
        }
      ],
      "answer": "D",
      "explanation": "P 是申请资源（通过则减 1，没资源就排队），V 是释放资源（加 1 并唤醒一个等待者）。\n\n互斥锁强调所有权（谁加谁解），信号量只看计数，可用于线程间、进程间的同步与资源计数，生产者消费者模型标配。"
    },
    {
      "id": "os-017",
      "category": "操作系统",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "线程池"
      ],
      "question": "CPU 密集型任务，线程池大小一般设为？",
      "options": [
        {
          "key": "A",
          "text": "越大越好"
        },
        {
          "key": "B",
          "text": "约等于 CPU 核数（核数+1）"
        },
        {
          "key": "C",
          "text": "核数的 5 倍"
        },
        {
          "key": "D",
          "text": "固定 1 个"
        }
      ],
      "answer": "B",
      "explanation": "CPU 密集时线程基本一直在算，开太多只会增加切换开销，核数个线程刚好打满 CPU。\n\nIO 密集（等网络/磁盘）线程多数时间在阻塞，可以开更多，经验公式：线程数 = 核数 ×（1+等待时间/计算时间）。"
    },
    {
      "id": "os-018",
      "category": "操作系统",
      "type": "multiple",
      "difficulty": 3,
      "tags": [
        "epoll",
        "ET",
        "LT"
      ],
      "question": "关于 epoll 的 ET 边缘触发模式，正确的有？",
      "options": [
        {
          "key": "A",
          "text": "状态变化时只通知一次，必须循环读到 EAGAIN 才算读干净"
        },
        {
          "key": "B",
          "text": "必须配合非阻塞 fd，避免阻塞读饿死其他连接"
        },
        {
          "key": "C",
          "text": "减少事件重复通知，高并发下效率高于 LT"
        },
        {
          "key": "D",
          "text": "可以直接用阻塞读，语义和 LT 一样"
        }
      ],
      "answer": [
        "A",
        "B",
        "C"
      ],
      "explanation": "LT 没读完会反复通知，编程简单是默认模式；ET 只在数据到来的边沿通知一次，漏读就再也不会被唤醒。\n\n正确姿势：fd 设 O_NONBLOCK，while(read) 直到返回 EAGAIN，write 同理处理部分写入。"
    },
    {
      "id": "os-019",
      "category": "操作系统",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "信号"
      ],
      "question": "下列信号中，既不能被捕获也不能被忽略，管理员一定能杀掉进程的是？",
      "options": [
        {
          "key": "A",
          "text": "SIGINT（2）"
        },
        {
          "key": "B",
          "text": "SIGCHLD（17）"
        },
        {
          "key": "C",
          "text": "SIGKILL（9）和 SIGSTOP（19）"
        },
        {
          "key": "D",
          "text": "SIGALRM（14）"
        }
      ],
      "answer": "C",
      "explanation": "SIGKILL 直接由内核终止进程，不给处理机会；SIGSTOP 强制暂停。\n\n普通 kill 杀不掉的卡死进程（比如陷在不可中断睡眠 D 状态）要先看 /proc 里卡在哪，D 状态连 SIGKILL 也要等 IO 返回。"
    },
    {
      "id": "os-020",
      "category": "操作系统",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "用户态",
        "内核态"
      ],
      "question": "用户态程序通过哪些途径会进入内核态？",
      "options": [
        {
          "key": "A",
          "text": "进程切换线程时"
        },
        {
          "key": "B",
          "text": "只有系统调用一种"
        },
        {
          "key": "C",
          "text": "系统调用（主动）、异常/缺页、设备中断"
        },
        {
          "key": "D",
          "text": "普通函数调用"
        }
      ],
      "answer": "C",
      "explanation": "区分用户态/内核态是为了保护：清内存、改页表这类危险指令只能内核执行，用户程序通过受控的系统调用请求服务。\n\n系统调用是主动陷入，缺页和中断是被动进入，三者都要经过内核的中断/异常向量。"
    },
    {
      "id": "os-021",
      "category": "操作系统",
      "type": "multiple",
      "difficulty": 3,
      "tags": [
        "页表",
        "虚拟内存"
      ],
      "question": "引入虚拟内存和页表，带来的好处有？",
      "options": [
        {
          "key": "A",
          "text": "每个进程独占完整虚拟地址空间，物理内存不够也能跑"
        },
        {
          "key": "B",
          "text": "物理页可以零散分配，虚拟地址仍然连续"
        },
        {
          "key": "C",
          "text": "页表项带权限位，实现读写/用户内核态内存保护"
        },
        {
          "key": "D",
          "text": "进程之间地址空间隔离，互不影响"
        }
      ],
      "answer": [
        "A",
        "B",
        "C",
        "D"
      ],
      "explanation": "页表是虚拟地址到物理地址的映射，按页（通常 4K）管理，避免了为每个字节建映射的巨大开销。\n\nMMU 翻译地址，TLB 缓存频繁使用的映射；没有 MMU 的 MCU（如 Cortex-M）无法支持这种完整虚拟内存。"
    },
    {
      "id": "os-022",
      "category": "操作系统",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "malloc",
        "brk",
        "mmap"
      ],
      "question": "glibc 的 malloc 对小块和大块内存，底层分别走什么？",
      "options": [
        {
          "key": "A",
          "text": "全部用 brk"
        },
        {
          "key": "B",
          "text": "小块用 mmap，大块用 brk"
        },
        {
          "key": "C",
          "text": "全部用 mmap"
        },
        {
          "key": "D",
          "text": "小于约 128K 用 brk 扩展堆，大于 128K 直接 mmap 匿名映射"
        }
      ],
      "answer": "D",
      "explanation": "brk 移动堆顶，分配器内部用空闲链表（池化）管理，减少系统调用；大块 mmap 的好处是 free 时直接 munmap 还给系统，不会被 brk 高水位锁住。\n\n阈值可通过 mallopt 调整；嵌入式里常用更精简的分配器（tlsf、jemalloc）。"
    },
    {
      "id": "os-023",
      "category": "操作系统",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "缺页中断"
      ],
      "question": "进程首次访问一块已 malloc 但还没物理页的内存，硬件触发什么？",
      "options": [
        {
          "key": "A",
          "text": "自动跳过该访问"
        },
        {
          "key": "B",
          "text": "编译期报错"
        },
        {
          "key": "C",
          "text": "缺页异常，内核分配物理页、填好页表后指令重新执行"
        },
        {
          "key": "D",
          "text": "立即段错误终止"
        }
      ],
      "answer": "C",
      "explanation": "这是按需分页的核心：访问合法但未分配的页，缺页中断里补上；访问根本不合法的地址（野指针、越界）才是 SIGSEGV。\n\n区分：minor fault 页已在内存（如共享、回收），major fault 要从磁盘读回，代价高得多。"
    },
    {
      "id": "os-024",
      "category": "操作系统",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "mmap"
      ],
      "question": "mmap 内存映射最典型的使用场景是？",
      "options": [
        {
          "key": "A",
          "text": "声明栈上局部变量"
        },
        {
          "key": "B",
          "text": "大文件频繁读写、进程间共享内存、硬件寄存器映射"
        },
        {
          "key": "C",
          "text": "字符串常量存储"
        },
        {
          "key": "D",
          "text": "分配几个字节的小对象"
        }
      ],
      "answer": "B",
      "explanation": "mmap 把文件或设备映射到地址空间，读写指针就等于操作文件，省掉 read/write 的用户-内核拷贝。\n\n驱动里 mmap 实现常配合 remap_pfn_range 把物理 IO 映射给用户态；多进程共享同一映射靠它实现。"
    },
    {
      "id": "os-025",
      "category": "操作系统",
      "type": "multiple",
      "difficulty": 3,
      "tags": [
        "自旋锁",
        "信号量"
      ],
      "question": "关于自旋锁和信号量，下列说法正确的有？",
      "options": [
        {
          "key": "A",
          "text": "自旋锁持有者不能睡眠，否则没人能释放锁导致死锁"
        },
        {
          "key": "B",
          "text": "信号量获取失败会挂起睡眠，CPU 可执行别的任务"
        },
        {
          "key": "C",
          "text": "中断上下文不能睡眠，只能用自旋锁且要先关本地中断"
        },
        {
          "key": "D",
          "text": "自旋锁获取失败就忙循环，不睡眠，临界区必须极短"
        }
      ],
      "answer": [
        "A",
        "B",
        "C",
        "D"
      ],
      "explanation": "选择依据：临界区短、不能睡眠（中断/原子上下文）→ spin_lock_irqsave；临界区长、允许调度 → mutex/信号量。\n\n多核下自旋锁真正忙等，单核非抢占内核里自旋锁实际只做关抢占，理解这点能答出深度。"
    },
    {
      "id": "os-026",
      "category": "操作系统",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "静态库",
        "动态库"
      ],
      "question": "关于静态库（.a/.lib）的特点，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "运行时多个进程共享一份"
        },
        {
          "key": "B",
          "text": "Linux 下后缀 .so"
        },
        {
          "key": "C",
          "text": "链接时把代码直接拷进可执行文件，体积大但独立、加载快"
        },
        {
          "key": "D",
          "text": "升级库后程序自动更新"
        }
      ],
      "answer": "C",
      "explanation": "动态库（.so）运行时加载、多进程共享、升级方便，但有加载开销和版本兼容问题。\n\n嵌入式固件常用静态链接，部署就是单个文件，不依赖目标板上有没有库。"
    },
    {
      "id": "os-027",
      "category": "操作系统",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "硬链接",
        "软链接"
      ],
      "question": "关于硬链接，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "与原文件共享同一个 inode，不能跨文件系统，一般不能链接目录"
        },
        {
          "key": "B",
          "text": "是一个独立的新文件副本"
        },
        {
          "key": "C",
          "text": "原文件删除后立刻变成死链"
        },
        {
          "key": "D",
          "text": "保存的是目标路径字符串，可跨文件系统"
        }
      ],
      "answer": "A",
      "explanation": "硬链接是同一 inode 的多个名字，删一个名字不影响其他；软链接（符号链接）存路径，原文件删除后成死链。\n\n目录默认禁止硬链接是为了防止文件系统出现环；ln 创建硬链接，ln -s 创建软链接。"
    },
    {
      "id": "os-028",
      "category": "操作系统",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "顶半部",
        "底半部"
      ],
      "question": "Linux 中断处理的顶半部（top half）负责什么？",
      "options": [
        {
          "key": "A",
          "text": "耗时的数据加工和协议解析"
        },
        {
          "key": "B",
          "text": "进程调度切换"
        },
        {
          "key": "C",
          "text": "用户态的界面刷新"
        },
        {
          "key": "D",
          "text": "最紧急的事：应答/屏蔽中断、读硬件数据，全程不能睡眠"
        }
      ],
      "answer": "D",
      "explanation": "顶半部首尾尽量短，把不紧急的工作推后给底半部：softirq、tasklet、workqueue（只有 workqueue 是进程上下文可睡眠）。\n\n设计目的：关中断时间越长，其他中断和系统响应越慢，所以要尽快恢复现场。"
    },
    {
      "id": "os-029",
      "category": "操作系统",
      "type": "multiple",
      "difficulty": 2,
      "tags": [
        "原子性",
        "可见性",
        "有序性"
      ],
      "question": "并发编程中必须处理的三个核心问题是？",
      "options": [
        {
          "key": "A",
          "text": "可见性：一个线程的修改其他线程立刻能看到"
        },
        {
          "key": "B",
          "text": "原子性：操作不可被打断"
        },
        {
          "key": "C",
          "text": "可移植性"
        },
        {
          "key": "D",
          "text": "有序性：禁止编译器/CPU 乱序重排破坏逻辑"
        }
      ],
      "answer": [
        "A",
        "B",
        "D"
      ],
      "explanation": "对应工具：锁/原子操作保证原子性，volatile/内存屏障保证可见性和有序性。\n\nC 的 volatile 只防编译器优化，不保证多核缓存可见，所以 Linux 内核用 smp_wmb/rmb 这类显式屏障，这是大厂高频深挖点。"
    },
    {
      "id": "os-030",
      "category": "操作系统",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "GDB"
      ],
      "question": "GDB 中设置条件断点（循环第 100 次才停）的正确写法是？",
      "options": [
        {
          "key": "A",
          "text": "break 行号 if 条件，例如 break 20 if i==100"
        },
        {
          "key": "B",
          "text": "continue 条件"
        },
        {
          "key": "C",
          "text": "break 条件"
        },
        {
          "key": "D",
          "text": "watch 条件"
        }
      ],
      "answer": "A",
      "explanation": "调试多进程用 `set follow-fork-mode child/parent`；watch 是硬件监视点，变量被修改时停。\n\n前提是编译加 -g 带调试符号，否则只有汇编没有源码行号。"
    },
    {
      "id": "net-002",
      "category": "网络",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "socket",
        "TCP"
      ],
      "question": "TCP 服务器端 socket 编程的标准函数顺序是？",
      "options": [
        {
          "key": "A",
          "text": "bind → socket → accept"
        },
        {
          "key": "B",
          "text": "listen → bind → socket"
        },
        {
          "key": "C",
          "text": "socket → connect → listen"
        },
        {
          "key": "D",
          "text": "socket → bind → listen → accept"
        }
      ],
      "answer": "D",
      "explanation": "socket 建套接字，bind 绑定 IP 端口，listen 变被动监听并设连接队列，accept 取完成握手的连接。\n\n客户端是 socket → connect；listen 的 backlog 分半连接/全连接两个队列，是三次握手的内核实现。"
    },
    {
      "id": "net-003",
      "category": "网络",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "三次握手"
      ],
      "question": "TCP 建立连接为什么必须三次握手，两次行不行？",
      "options": [
        {
          "key": "A",
          "text": "三次握手是为了加密传输"
        },
        {
          "key": "B",
          "text": "两次握手速度更快，完全可以替代"
        },
        {
          "key": "C",
          "text": "三次握手只是历史习惯，没有实际作用"
        },
        {
          "key": "D",
          "text": "两次无法确认客户端的接收能力，且网络中滞留的旧 SYN 可能让服务端错误建立空连接"
        }
      ],
      "answer": "D",
      "explanation": "三次握手让双方都确认了「我能发、能收，对方也能发、能收」，并同步各自初始序列号。\n\n经典场景：客户端第一个 SYN 在网络里卡住，超时重发并完成连接后，旧 SYN 才到达。两次握手时服务端会直接建立连接干等；三次握手时客户端会拒绝这个无效连接。"
    },
    {
      "id": "net-004",
      "category": "网络",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "四次挥手"
      ],
      "question": "TCP 断开连接为什么需要四次挥手，而不是像握手一样合并？",
      "options": [
        {
          "key": "A",
          "text": "协议强制规定，与数据无关"
        },
        {
          "key": "B",
          "text": "服务端收到 FIN 时可能还有数据没发完，先回 ACK，等数据发完再发自己的 FIN"
        },
        {
          "key": "C",
          "text": "网络延迟导致必须四次"
        },
        {
          "key": "D",
          "text": "四次挥手用于加密"
        }
      ],
      "answer": "B",
      "explanation": "TCP 全双工，两个方向要分别关闭。收到 FIN 只代表对方不再发数据，自己却还能发，所以 ACK 和 FIN 是两个独立动作。\n\n如果服务端确实没数据要发，ACK 和 FIN 也可能合并，实际抓包有时看到三次。"
    },
    {
      "id": "net-005",
      "category": "网络",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "TIME_WAIT",
        "2MSL"
      ],
      "question": "主动关闭方进入 TIME_WAIT 等待 2MSL，目的是什么？",
      "options": [
        {
          "key": "A",
          "text": "节省服务器内存"
        },
        {
          "key": "B",
          "text": "释放端口占用"
        },
        {
          "key": "C",
          "text": "保证最后一个 ACK 丢失时还能重发，并让旧连接的报文在网络中自然消亡"
        },
        {
          "key": "D",
          "text": "加快下次连接速度"
        }
      ],
      "answer": "C",
      "explanation": "MSL 是报文最大生存时间。等 2MSL：一来一回覆盖「ACK 丢失→服务端重发 FIN→本方再回 ACK」的完整周期；同时防止旧报文混入后续相同四元组的新连接。\n\n高并发服务器大量 TIME_WAIT 会占端口，可通过 SO_REUSEADDR、调整内核参数缓解。"
    },
    {
      "id": "net-006",
      "category": "网络",
      "type": "multiple",
      "difficulty": 2,
      "tags": [
        "TCP",
        "UDP"
      ],
      "question": "关于 TCP 和 UDP 的区别，下列说法正确的有？",
      "options": [
        {
          "key": "A",
          "text": "TCP 面向连接、可靠；UDP 无连接、尽最大努力交付"
        },
        {
          "key": "B",
          "text": "UDP 支持一对一、一对多、多对多，TCP 只能一对一"
        },
        {
          "key": "C",
          "text": "TCP 有流量控制和拥塞控制，UDP 没有"
        },
        {
          "key": "D",
          "text": "TCP 头部至少 20 字节，UDP 头部固定 8 字节"
        }
      ],
      "answer": [
        "A",
        "B",
        "C",
        "D"
      ],
      "explanation": "四项都是标准对比。TCP 面向字节流，UDP 面向报文，保留应用消息边界。\n\n嵌入式里 Modbus TCP 走 TCP，CoAP/DHCP/服务发现常走 UDP，选型看可靠性和实时性的权衡。"
    },
    {
      "id": "net-007",
      "category": "网络",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "粘包"
      ],
      "question": "TCP 出现粘包/拆包的根本原因是？",
      "options": [
        {
          "key": "A",
          "text": "网卡硬件故障"
        },
        {
          "key": "B",
          "text": "网络发生丢包"
        },
        {
          "key": "C",
          "text": "客户端代码错误"
        },
        {
          "key": "D",
          "text": "TCP 是字节流协议，没有消息边界，内核按缓冲区和 MSS 情况合并或拆分"
        }
      ],
      "answer": "D",
      "explanation": "应用层一次 send 的两条消息，TCP 可能合在一个段发出（粘），一条大消息也可能拆成多个段（拆），接收方 read 到的字节数没有任何消息语义。\n\nUDP 按报文边界交付，不存在这个问题。"
    },
    {
      "id": "net-008",
      "category": "网络",
      "type": "multiple",
      "difficulty": 3,
      "tags": [
        "粘包",
        "TLV"
      ],
      "question": "工程上解决 TCP 粘包/拆包的常用方案有？",
      "options": [
        {
          "key": "A",
          "text": "单纯加大接收缓冲区"
        },
        {
          "key": "B",
          "text": "固定消息长度，不足补齐"
        },
        {
          "key": "C",
          "text": "消息头带长度字段，即 TLV/长度+内容"
        },
        {
          "key": "D",
          "text": "用特殊分隔符标记边界（注意转义）"
        }
      ],
      "answer": [
        "B",
        "C",
        "D"
      ],
      "explanation": "D 解决不了问题，缓冲区再大也无法区分消息边界。\n\n主流是长度字段方案：先读固定头部拿到 body 长度，再循环读满 body，配合状态机处理半包，这是写网络库/协议栈的基本功。"
    },
    {
      "id": "net-009",
      "category": "网络",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "UDP",
        "应用场景"
      ],
      "question": "下列场景最适合使用 UDP 的是？",
      "options": [
        {
          "key": "A",
          "text": "实时音视频、DNS 查询、局域网广播，容忍少量丢包、追求低延迟"
        },
        {
          "key": "B",
          "text": "固件文件完整下载"
        },
        {
          "key": "C",
          "text": "邮件发送"
        },
        {
          "key": "D",
          "text": "网页 HTTPS 访问"
        }
      ],
      "answer": "A",
      "explanation": "UDP 无握手、无重传，延迟可控。需要可靠性时可在应用层补序列号、ACK、重传（如 QUIC、自定义协议）。"
    },
    {
      "id": "net-010",
      "category": "网络",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "慢启动",
        "拥塞控制"
      ],
      "question": "TCP 慢启动阶段，拥塞窗口的增长规律是？",
      "options": [
        {
          "key": "A",
          "text": "固定不变"
        },
        {
          "key": "B",
          "text": "从很小开始，每个 RTT 指数翻倍，达到慢启动阈值后改为线性增长"
        },
        {
          "key": "C",
          "text": "随机增长"
        },
        {
          "key": "D",
          "text": "始终线性增长"
        }
      ],
      "answer": "B",
      "explanation": "慢启动其实一点不慢，是指数探测网络容量；丢包时认为拥塞，阈值减半、窗口重新从小开始。\n\n拥塞控制四算法：慢启动、拥塞避免、快速重传、快速恢复，面试常要求完整讲一遍。"
    },
    {
      "id": "net-011",
      "category": "网络",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "字节序",
        "htons"
      ],
      "question": "函数 htons 的作用是？",
      "options": [
        {
          "key": "A",
          "text": "host to network short，把 16 位主机字节序转成网络字节序（大端）"
        },
        {
          "key": "B",
          "text": "network to host short"
        },
        {
          "key": "C",
          "text": "转换 32 位整数"
        },
        {
          "key": "D",
          "text": "把大端转小端"
        }
      ],
      "answer": "A",
      "explanation": "命名规律：h=host，n=network，s=short(16)，l=long(32)。端口用 htons，IP 地址用 htonl。\n\n网络字节序统一规定为大端，不同架构主机互通必须先转换，否则端口/地址解析错误。"
    },
    {
      "id": "net-012",
      "category": "网络",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "IPv4",
        "IPv6"
      ],
      "question": "IPv4 和 IPv6 的地址位数分别是？",
      "options": [
        {
          "key": "A",
          "text": "32 位，64 位"
        },
        {
          "key": "B",
          "text": "64 位，128 位"
        },
        {
          "key": "C",
          "text": "32 位，128 位"
        },
        {
          "key": "D",
          "text": "48 位，96 位"
        }
      ],
      "answer": "C",
      "explanation": "IPv4 约 43 亿地址已枯竭，IPv6 地址空间大到可以给每个设备分配公网地址，还内置 IPSec、简化包头。\n\nIPv4 用点分十进制，IPv6 用冒号分十六进制。"
    },
    {
      "id": "net-013",
      "category": "网络",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "私有地址"
      ],
      "question": "下列属于私有 IP 地址（内网保留地址）的是？",
      "options": [
        {
          "key": "A",
          "text": "8.8.8.8"
        },
        {
          "key": "B",
          "text": "202.108.22.5"
        },
        {
          "key": "C",
          "text": "192.168.1.100"
        },
        {
          "key": "D",
          "text": "1.1.1.1"
        }
      ],
      "answer": "C",
      "explanation": "三段私有地址：10.0.0.0/8、172.16.0.0/12、192.168.0.0/16，靠 NAT 复用公网地址。\n\n私有地址不能在公网路由，家里设备基本都在这几个网段。"
    },
    {
      "id": "str-001",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "strlen"
      ],
      "question": "strlen 统计字符串长度时，遇到什么停止？",
      "options": [
        {
          "key": "A",
          "text": "数组声明的长度"
        },
        {
          "key": "B",
          "text": "第一个 '\\0'"
        },
        {
          "key": "C",
          "text": "空格"
        },
        {
          "key": "D",
          "text": "换行符"
        }
      ],
      "answer": "B",
      "explanation": "C 字符串靠 '\\0' 结尾，没有内置长度。如果字符串没正确终止，strlen 会越界一直找下去，结果不可预测。"
    },
    {
      "id": "str-002",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "strcmp"
      ],
      "question": "strcmp(s1, s2) 在两个字符串相等时返回？",
      "options": [
        {
          "key": "A",
          "text": "-1"
        },
        {
          "key": "B",
          "text": "1"
        },
        {
          "key": "C",
          "text": "正数"
        },
        {
          "key": "D",
          "text": "0"
        }
      ],
      "answer": "D",
      "explanation": "返回第一处不同字符的 ASCII 差值：s1 小返回负数，大返回正数，完全相等返回 0。\n\n判断字符串相等必须用 `strcmp(a,b)==0`，直接写 `a==b` 比较的是两个指针地址，几乎永远不相等，这是高频笔误。"
    },
    {
      "id": "str-003",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "memset",
        "陷阱"
      ],
      "question": "执行 `int x; memset(&x, 1, sizeof(x));` 后 x 的值是？",
      "options": [
        {
          "key": "A",
          "text": "0x01010101（每个字节都被写成 0x01）"
        },
        {
          "key": "B",
          "text": "0x10101010"
        },
        {
          "key": "C",
          "text": "1"
        },
        {
          "key": "D",
          "text": "0"
        }
      ],
      "answer": "A",
      "explanation": "memset 是**逐字节**填充，把目标范围每个字节都写成同一个值。想把 int 清零写 0 没问题（每字节 0x00），写 1 就会得到 0x01010101。\n\n所以非字符类型用 memset 赋非零值基本都是错的，要按类型直接赋值。"
    },
    {
      "id": "str-004",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "memcpy",
        "memmove"
      ],
      "question": "源和目标内存区域发生重叠时，应该用哪个函数？",
      "options": [
        {
          "key": "A",
          "text": "memset"
        },
        {
          "key": "B",
          "text": "memmove，它内部判断方向保证重叠安全"
        },
        {
          "key": "C",
          "text": "memcpy，它自动处理重叠"
        },
        {
          "key": "D",
          "text": "strcpy"
        }
      ],
      "answer": "B",
      "explanation": "memcpy 只保证不重叠场景的快速复制，重叠时结果未定义；memmove 可以理解为「安全版 memcpy」，必要时先拷到临时区再搬，代价是略慢。\n\n环形缓冲区前移、数组内部插入元素这类操作要想到 memmove。"
    },
    {
      "id": "hw-001",
      "category": "单片机",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "UART",
        "帧格式"
      ],
      "question": "UART 一帧中 8 个数据位的发送顺序是？",
      "options": [
        {
          "key": "A",
          "text": "从最低位 LSB 开始"
        },
        {
          "key": "B",
          "text": "从最高位 MSB 开始"
        },
        {
          "key": "C",
          "text": "随机顺序"
        },
        {
          "key": "D",
          "text": "先发校验位"
        }
      ],
      "answer": "A",
      "explanation": "UART 低位先行，和 IIC/SPI 一致（多数串行协议 LSB first，SPI 可配置）。\n\n完整帧：空闲高 → 起始位（拉低）→ 8 数据位（LSB 起）→ 可选校验 → 停止位（拉高）。"
    },
    {
      "id": "hw-002",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "波特率"
      ],
      "question": "串口波特率 115200 的准确含义是？",
      "options": [
        {
          "key": "A",
          "text": "每秒传输 115200 个二进制位"
        },
        {
          "key": "B",
          "text": "主频 115200Hz"
        },
        {
          "key": "C",
          "text": "每秒 115200 帧"
        },
        {
          "key": "D",
          "text": "每秒传输 115200 个字节"
        }
      ],
      "answer": "A",
      "explanation": "波特率单位是 bit/s。算实际字节吞吐要除以一帧总位数，比如 8N1 一帧 10 位，115200 下约 11520 字节/秒。\n\n收发双方波特率必须一致，误差过大会在长帧上累计错位，这是异步通信的命门。"
    },
    {
      "id": "hw-003",
      "category": "单片机",
      "type": "multiple",
      "difficulty": 2,
      "tags": [
        "RS485",
        "RS232"
      ],
      "question": "RS485 相比 RS232 的优势有？",
      "options": [
        {
          "key": "A",
          "text": "总线上可挂多个收发器，支持多设备"
        },
        {
          "key": "B",
          "text": "传输距离可达上千米"
        },
        {
          "key": "C",
          "text": "差分信号传输，抗共模干扰能力强"
        },
        {
          "key": "D",
          "text": "严格一对一，不能扩展"
        }
      ],
      "answer": [
        "A",
        "B",
        "C"
      ],
      "explanation": "RS232 单端电平、一对一、约 15m；RS485 用 A/B 两线压差表示 0/1，工业现场长线缆首选。\n\n注意 RS485 是半双工，收发切换有方向控制，软件上要处理好发送完再切接收的时序。"
    },
    {
      "id": "hw-004",
      "category": "单片机",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "IIC",
        "总线"
      ],
      "question": "IIC 总线由哪两根线构成？",
      "options": [
        {
          "key": "A",
          "text": "MOSI 和 MISO"
        },
        {
          "key": "B",
          "text": "SDA 数据线和 SCL 时钟线"
        },
        {
          "key": "C",
          "text": "SCLK 和 CS"
        },
        {
          "key": "D",
          "text": "TX 和 RX"
        }
      ],
      "answer": "B",
      "explanation": "两线都要上拉电阻，空闲为高，器件靠开漏输出拉低，天然支持线与和多主机仲裁。\n\n7 位地址空间最多约 112 个可用设备，典型用于传感器、EEPROM、RTC 等低速芯片。"
    },
    {
      "id": "hw-005",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "IIC",
        "起始信号"
      ],
      "question": "IIC 的起始信号条件是？",
      "options": [
        {
          "key": "A",
          "text": "两根线同时拉低"
        },
        {
          "key": "B",
          "text": "SCL 为高电平时，SDA 由高电平向低电平跳变"
        },
        {
          "key": "C",
          "text": "SCL 为低时 SDA 跳变"
        },
        {
          "key": "D",
          "text": "SDA 由低变高"
        }
      ],
      "answer": "B",
      "explanation": "停止信号正好相反：SCL 高时 SDA 由低变高。数据位则在 SCL 低电平期间变化、高电平期间保持稳定供读取，靠这个区分数据和控制信号。"
    },
    {
      "id": "hw-006",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "IIC",
        "ACK"
      ],
      "question": "IIC 每发送 8 位数据后第 9 个时钟的应答（ACK）如何产生？",
      "options": [
        {
          "key": "A",
          "text": "不需要应答"
        },
        {
          "key": "B",
          "text": "发送方主动拉高 SDA"
        },
        {
          "key": "C",
          "text": "接收方把 SDA 拉低表示应答，保持高电平表示 NACK"
        },
        {
          "key": "D",
          "text": "SCL 上产生负脉冲"
        }
      ],
      "answer": "C",
      "explanation": "NACK 常出现在主机读数据的最后一个字节，告诉从机「我读完了」，随后发停止信号。\n\n调试 IIC 通信第一步就是看地址字节后有没有 ACK，没有通常是地址错、接线或上拉问题。"
    },
    {
      "id": "hw-007",
      "category": "单片机",
      "type": "multiple",
      "difficulty": 1,
      "tags": [
        "SPI",
        "四线"
      ],
      "question": "标准 SPI 至少包含哪四根线？",
      "options": [
        {
          "key": "A",
          "text": "SCLK 串行时钟"
        },
        {
          "key": "B",
          "text": "MISO 主入从出"
        },
        {
          "key": "C",
          "text": "MOSI 主出从入"
        },
        {
          "key": "D",
          "text": "CS/SS 片选"
        }
      ],
      "answer": [
        "A",
        "B",
        "C",
        "D"
      ],
      "explanation": "MOSI 和 MISO 同时存在，时钟沿一发一收，所以是全双工。每个从设备独占一条 CS，主机用拉低 CS 选中它。"
    },
    {
      "id": "hw-008",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "SPI",
        "CPOL",
        "CPHA"
      ],
      "question": "SPI 四种工作模式中，模式 0 的配置是？",
      "options": [
        {
          "key": "A",
          "text": "CPOL=0，CPHA=0，空闲低电平、第一个边沿采样"
        },
        {
          "key": "B",
          "text": "CPOL=0，CPHA=1"
        },
        {
          "key": "C",
          "text": "CPOL=1，CPHA=1"
        },
        {
          "key": "D",
          "text": "CPOL=1，CPHA=0"
        }
      ],
      "answer": "A",
      "explanation": "CPOL 决定空闲电平（0 低 1 高），CPHA 决定第几个边沿采样（0 第一个，1 第二个）。\n\n主机和从机必须配置成同一模式，否则采样错位；具体模式以器件手册为准，模式 0 和模式 3 最常见。"
    },
    {
      "id": "hw-009",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "SPI",
        "片选"
      ],
      "question": "SPI 主机通过什么方式选中某个从设备？",
      "options": [
        {
          "key": "A",
          "text": "把对应从设备的 CS 片选线拉低"
        },
        {
          "key": "B",
          "text": "广播时钟信号"
        },
        {
          "key": "C",
          "text": "修改 MISO 电平"
        },
        {
          "key": "D",
          "text": "发送一个地址字节让从机比对"
        }
      ],
      "answer": "A",
      "explanation": "IIC 靠地址字节寻址，SPI 靠硬件片选，这是两者最直观的区别。\n\nSPI 没有应答机制，主机无法直接确认从机是否在线，需要靠协议层校验或读回验证。"
    },
    {
      "id": "hw-010",
      "category": "单片机",
      "type": "multiple",
      "difficulty": 3,
      "tags": [
        "IIC",
        "SPI",
        "对比"
      ],
      "question": "关于 IIC 和 SPI 的对比，下列说法正确的有？",
      "options": [
        {
          "key": "A",
          "text": "IIC 有应答机制，SPI 没有"
        },
        {
          "key": "B",
          "text": "SPI 时钟和速率通常更高"
        },
        {
          "key": "C",
          "text": "IIC 只占两根引脚，节省 IO"
        },
        {
          "key": "D",
          "text": "IIC 半双工，SPI 全双工"
        }
      ],
      "answer": [
        "A",
        "B",
        "C",
        "D"
      ],
      "explanation": "选型口诀：引脚紧张、设备多、低速 → IIC；追求吞吐、全双工、控制简单 → SPI。\n\nSPI 每多一个从设备多一条 CS，设备很多时 IO 反而不省，可用译码器扩展。"
    },
    {
      "id": "hw-011",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "CAN",
        "错误"
      ],
      "question": "下列哪一项**不属于** CAN 总线定义的错误类型？",
      "options": [
        {
          "key": "A",
          "text": "应答 ACK 错误"
        },
        {
          "key": "B",
          "text": "位错误"
        },
        {
          "key": "C",
          "text": "CRC 错误"
        },
        {
          "key": "D",
          "text": "奇偶校验错误"
        }
      ],
      "answer": "D",
      "explanation": "CAN 五类错误：位错误、填充错误、CRC 错误、格式错误、应答错误，没有奇偶校验，完整性靠更强的 CRC。\n\nCAN 节点出错后按错误计数器主动进入错误主动、错误被动、总线关闭三种状态，具备自保护能力，这是车载总线可靠性的核心设计。"
    },
    {
      "id": "hw-012",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "SRAM",
        "DRAM"
      ],
      "question": "关于 SRAM 和 DRAM，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "DRAM 不需要刷新，靠电容永久保存"
        },
        {
          "key": "B",
          "text": "两者都需要时钟同步刷新"
        },
        {
          "key": "C",
          "text": "SRAM 容量大、价格便宜，做主存"
        },
        {
          "key": "D",
          "text": "SRAM 不需刷新、速度快、成本高，常用于片内 RAM 和 Cache"
        }
      ],
      "answer": "D",
      "explanation": "DRAM 靠电容存电荷，必须周期性刷新否则数据丢失，密度高、便宜，DDR 就是 DRAM；SRAM 用锁存器，无需刷新、延迟低，MCU 片内 RAM 基本都是 SRAM。"
    },
    {
      "id": "hw-013",
      "category": "单片机",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "RAM",
        "ROM"
      ],
      "question": "下列存储器中，断电后数据会丢失的是？",
      "options": [
        {
          "key": "A",
          "text": "EEPROM"
        },
        {
          "key": "B",
          "text": "RAM"
        },
        {
          "key": "C",
          "text": "Flash"
        },
        {
          "key": "D",
          "text": "ROM"
        }
      ],
      "answer": "B",
      "explanation": "RAM 是易失性存储器；ROM、Flash、EEPROM 都能长期掉电保存。固件、常量、参数分别放 Flash/EEPROM，运行变量放 RAM。"
    },
    {
      "id": "hw-014",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "NOR",
        "NAND"
      ],
      "question": "NOR Flash 相比 NAND Flash 的典型特点是？",
      "options": [
        {
          "key": "A",
          "text": "完全不能擦写"
        },
        {
          "key": "B",
          "text": "不需要擦除就能按字节改写"
        },
        {
          "key": "C",
          "text": "容量大、便宜，CPU 可直接在上面运行代码"
        },
        {
          "key": "D",
          "text": "支持 XIP 片上直接取指，随机读快，容量小、单位成本高"
        }
      ],
      "answer": "D",
      "explanation": "NOR 地址线独立，可像内存一样随机读，适合存启动代码；NAND 按页读写、按块擦除，容量大成本低，适合存数据和文件系统，需要先加载到 RAM 再执行。\n\n两者写之前都要先擦除，擦除最小单位是块（扇区）。"
    },
    {
      "id": "hw-015",
      "category": "单片机",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "存储体系"
      ],
      "question": "通用计算机三级存储体系按访问速度从快到慢是？",
      "options": [
        {
          "key": "A",
          "text": "Cache > 寄存器 > 外存"
        },
        {
          "key": "B",
          "text": "硬盘 > RAM > Cache"
        },
        {
          "key": "C",
          "text": "寄存器 > Cache > 主存 > 外存"
        },
        {
          "key": "D",
          "text": "主存 > 寄存器 > Cache"
        }
      ],
      "answer": "C",
      "explanation": "越快的越贵、容量越小，靠分层在速度和成本间平衡。Cache 命中率通常 80–90%，所以大部分访问在高速层就完成。"
    },
    {
      "id": "hw-016",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "RISC",
        "CISC"
      ],
      "question": "关于 RISC 精简指令集，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "指令定长、数量少、寄存器多、适合流水线，ARM 属于 RISC"
        },
        {
          "key": "B",
          "text": "x86 是典型 RISC"
        },
        {
          "key": "C",
          "text": "RISC 不支持流水线"
        },
        {
          "key": "D",
          "text": "指令不等长、数量庞大复杂"
        }
      ],
      "answer": "A",
      "explanation": "CISC（如 x86）指令复杂不等长；RISC 指令简单规整，编译器和硬件更容易做超标量流水线。ARM、RISC-V 都是 RISC 阵营。"
    },
    {
      "id": "hw-017",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "流水线",
        "数据冒险"
      ],
      "question": "流水线中，下一条指令的操作数依赖上一条尚未写回的结果，属于哪种冒险？",
      "options": [
        {
          "key": "A",
          "text": "结构冒险，资源冲突"
        },
        {
          "key": "B",
          "text": "控制冒险，分支跳转引起"
        },
        {
          "key": "C",
          "text": "数据冒险，可用旁路转发（forwarding）或插入停顿解决"
        },
        {
          "key": "D",
          "text": "不是冒险，流水线自动处理"
        }
      ],
      "answer": "C",
      "explanation": "三类冒险：结构（同一资源争用）、数据（依赖）、控制（分支改变 PC）。\n\n控制冒险靠分支预测、延迟槽处理；理解流水线冒险能解释为什么编译器有时要调整指令顺序。"
    },
    {
      "id": "hw-018",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "Cache",
        "写回",
        "写直达"
      ],
      "question": "Cache 的写回（write-back）策略是指？",
      "options": [
        {
          "key": "A",
          "text": "先只写 Cache 并置脏位，该块被替换时才一次性写回主存"
        },
        {
          "key": "B",
          "text": "每次写 Cache 的同时立刻写主存"
        },
        {
          "key": "C",
          "text": "永远不写主存"
        },
        {
          "key": "D",
          "text": "直接跳过 Cache 写主存"
        }
      ],
      "answer": "A",
      "explanation": "写直达（write-through）每次都写主存，一致性简单但慢；写回合并多次写、带宽利用好，但要维护脏位，一致性更复杂。"
    },
    {
      "id": "hw-019",
      "category": "单片机",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "中断",
        "异常"
      ],
      "question": "中断和异常最本质的区别是？",
      "options": [
        {
          "key": "A",
          "text": "中断由外部硬件异步引起，异常由 CPU 执行指令本身同步引起"
        },
        {
          "key": "B",
          "text": "两者完全相同"
        },
        {
          "key": "C",
          "text": "中断不能被屏蔽"
        },
        {
          "key": "D",
          "text": "异常来自外部，中断来自内部"
        }
      ],
      "answer": "A",
      "explanation": "缺页、未定义指令、除零属于异常；GPIO、定时器、串口外设触发的是中断。两者都走异常向量表，但来源和返回处理不同。"
    },
    {
      "id": "hw-020",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "DMA"
      ],
      "question": "DMA 在大批量数据传输中的核心价值是？",
      "options": [
        {
          "key": "A",
          "text": "外设和内存间直接搬运，CPU 只做初始化配置，传输完再中断通知"
        },
        {
          "key": "B",
          "text": "CPU 全程参与每个字节搬运"
        },
        {
          "key": "C",
          "text": "提高数据的计算精度"
        },
        {
          "key": "D",
          "text": "替代 CPU 执行指令运算"
        }
      ],
      "answer": "A",
      "explanation": "DMA 解放 CPU，搬运期间 CPU 可以做别的运算，适合 ADC 采样、串口收发、内存大块拷贝。\n\n注意 DMA 要求地址和宽度对齐，且 Cache 开启时要处理 Cache 一致性（clean/invalidate），否则 CPU 和 DMA 看到的数据不一致。"
    },
    {
      "id": "hw-021",
      "category": "单片机",
      "type": "multiple",
      "difficulty": 3,
      "tags": [
        "中断上下文",
        "禁忌"
      ],
      "question": "中断处理函数（硬中断上下文）中不应该做的事有？",
      "options": [
        {
          "key": "A",
          "text": "调用可能引起睡眠的信号量、mutex"
        },
        {
          "key": "B",
          "text": "耗时的数据处理，应推给底半部"
        },
        {
          "key": "C",
          "text": "调用可能睡眠的 malloc/kmalloc（非原子标志）"
        },
        {
          "key": "D",
          "text": "睡眠或任何可能阻塞的操作"
        }
      ],
      "answer": [
        "A",
        "B",
        "C",
        "D"
      ],
      "explanation": "中断没有进程上下文，无法被调度，一旦睡眠没人能唤醒它，直接死锁。\n\n正确做法：快进快出，只做清中断、读数据，耗时工作交给 tasklet/workqueue/softirq；必须分配内存用 GFP_ATOMIC。"
    },
    {
      "id": "drv-001",
      "category": "Linux驱动",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "kmalloc",
        "vmalloc"
      ],
      "question": "关于 kmalloc 和 vmalloc 的区别，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "DMA 缓冲区应该用 vmalloc"
        },
        {
          "key": "B",
          "text": "kmalloc 物理和虚拟地址都连续、大小受限、速度快，用于一般内核对象"
        },
        {
          "key": "C",
          "text": "vmalloc 保证物理地址连续，适合 DMA"
        },
        {
          "key": "D",
          "text": "kmalloc 可以申请任意大小且无上限"
        }
      ],
      "answer": "B",
      "explanation": "vmalloc 只保证虚拟连续、物理页可能零散，有建立页表的开销，适合大块不要求物理连续的内存。\n\nDMA 不经过 MMU，要求物理连续，要用 kmalloc（带 GFP_DMA）或 dma_alloc_coherent；普通内核小对象优先 kmalloc。"
    },
    {
      "id": "drv-002",
      "category": "Linux驱动",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "devm",
        "资源管理"
      ],
      "question": "驱动中使用 devm_kzalloc 相比 kzalloc 的好处是？",
      "options": [
        {
          "key": "A",
          "text": "分配的内存永远不需要释放且不占空间"
        },
        {
          "key": "B",
          "text": "可以分配超过物理内存的空间"
        },
        {
          "key": "C",
          "text": "内存与设备绑定，驱动 detach/卸载时内核自动释放，防止泄漏"
        },
        {
          "key": "D",
          "text": "分配速度比 kzalloc 快很多"
        }
      ],
      "answer": "C",
      "explanation": "devm_ 系列是设备资源管理（managed resource），probe 失败或 remove 时统一回收，省掉错误处理路径上一堆 goto free 的样板代码。\n\n注意它跟随设备生命周期，不适合需要在设备之外长期存活的数据。"
    },
    {
      "id": "drv-003",
      "category": "Linux驱动",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "uboot",
        "启动流程"
      ],
      "question": "U-Boot 第一阶段（汇编/板级初始化）主要完成的工作是？",
      "options": [
        {
          "key": "A",
          "text": "运行应用程序"
        },
        {
          "key": "B",
          "text": "挂载根文件系统"
        },
        {
          "key": "C",
          "text": "启动用户图形界面"
        },
        {
          "key": "D",
          "text": "初始化时钟、关看门狗和中断、初始化 SDRAM、重定位自身"
        }
      ],
      "answer": "D",
      "explanation": "第一阶段用汇编写最底层硬件初始化，把自己搬到 SDRAM 重定位；第二阶段（C 代码）初始化外设、把内核镜像和设备树读到内存、传参后调用内核。\n\n完整启动链：iROM/Boot ROM → U-Boot → Linux 内核 + 设备树 → 挂载根文件系统 → 用户空间。"
    },
    {
      "id": "bit-001",
      "category": "C语言",
      "type": "single",
      "question": "某 32 位外设寄存器 `REG`，需要在不影响其他位的前提下，把第 3 位（bit3）置 1，正确写法是？",
      "options": [
        {
          "key": "A",
          "text": "REG = (1 << 3);"
        },
        {
          "key": "B",
          "text": "REG |= (1 << 3);"
        },
        {
          "key": "C",
          "text": "REG &= (1 << 3);"
        },
        {
          "key": "D",
          "text": "REG ^= (1 << 3);"
        }
      ],
      "answer": "B",
      "explanation": "**先讲为什么不能直接赋值。** 寄存器每一位通常控制一个独立功能，直接 `REG = (1<<3)` 会把其余 31 位全部清 0，等于把别的配置一起关掉。\n\n**置位要用「读—改—写」。** `1 << 3` 得到一个只有 bit3 为 1 的掩码（二进制 `00001000`），再用按位或 `|=`：任何位 `或 1` 变 1、`或 0` 保持原值，于是 bit3 被置 1，其他位原样保留。\n\n- `&=` 是清 0 用的，`^=` 是翻转用的，都不满足「置 1」。\n- 这是操作硬件寄存器最基础的动作，HAL 库底层大量用这种写法。",
      "difficulty": 1,
      "tags": [
        "位运算",
        "寄存器",
        "读改写"
      ]
    },
    {
      "id": "bit-002",
      "category": "C语言",
      "type": "single",
      "question": "要把寄存器 `REG` 的第 5 位（bit5）清 0，且不影响其他位，正确写法是？",
      "options": [
        {
          "key": "A",
          "text": "REG |= ~(1 << 5);"
        },
        {
          "key": "B",
          "text": "REG &= (1 << 5);"
        },
        {
          "key": "C",
          "text": "REG = ~(1 << 5);"
        },
        {
          "key": "D",
          "text": "REG &= ~(1 << 5);"
        }
      ],
      "answer": "D",
      "explanation": "**清零的关键是构造一个「目标位为 0、其余位为 1」的掩码。**\n\n1. `1 << 5` 得到只有 bit5 为 1 的掩码；\n2. 按位取反 `~` 后，变成 bit5 为 0、其余位全为 1；\n3. 再用按位与 `&=`：任何位 `与 0` 变 0、`与 1` 保持原值，于是 bit5 被清 0，其他位不动。\n\n**为什么强调先取反再与？** 因为你想「关掉」某一位，就必须让掩码在该位上是 0。直接 `REG &= (1<<5)` 反而会把除 bit5 外的所有位清 0，是典型错误。",
      "difficulty": 1,
      "tags": [
        "位运算",
        "寄存器",
        "读改写"
      ]
    },
    {
      "id": "bit-003",
      "category": "C语言",
      "type": "single",
      "question": "要把寄存器 `REG` 的第 2 位（bit2）状态翻转（0 变 1、1 变 0），其他位不变，正确写法是？",
      "options": [
        {
          "key": "A",
          "text": "REG &= ~(1 << 2);"
        },
        {
          "key": "B",
          "text": "REG |= (1 << 2);"
        },
        {
          "key": "C",
          "text": "REG = ~REG;"
        },
        {
          "key": "D",
          "text": "REG ^= (1 << 2);"
        }
      ],
      "answer": "D",
      "explanation": "**翻转用异或 `^`。** 异或的规律是：与 1 异或，原值被翻转；与 0 异或，原值保持不变。\n\n`1 << 2` 得到只有 bit2 为 1 的掩码，`^=` 后 bit2 翻转、其他位与 0 异或保持不变。\n\n**三种基本位操作对应记忆：**\n\n| 需求 | 运算符 | 掩码 |\n|---|---|---|\n| 置 1 | `|=` | 目标位为 1 |\n| 清 0 | `&=` | 目标位为 0（先 `~`） |\n| 翻转 | `^=` | 目标位为 1 |\n\n`REG = ~REG` 会把全部 32 位一起翻转，不符合要求。",
      "difficulty": 1,
      "tags": [
        "位运算",
        "寄存器"
      ]
    },
    {
      "id": "bit-004",
      "category": "C语言",
      "type": "single",
      "question": "想判断寄存器 `REG` 的第 4 位（bit4）是否为 1，下列哪种判断写法正确？",
      "options": [
        {
          "key": "A",
          "text": "if (REG | (1 << 4))"
        },
        {
          "key": "B",
          "text": "if (REG ^ (1 << 4))"
        },
        {
          "key": "C",
          "text": "if (REG & (1 << 4))"
        },
        {
          "key": "D",
          "text": "if (REG == (1 << 4))"
        }
      ],
      "answer": "C",
      "explanation": "**判断某一位要用「与掩码」把该位单独提取出来。** `REG & (1<<4)` 的结果：bit4 为 1 时整体非 0（条件为真），bit4 为 0 时结果为 0（条件为假），其余位被掩码屏蔽，不影响判断。\n\n**为什么不能用 `==`？** `REG == (1<<4)` 要求整个寄存器恰好等于这个掩码，即除 bit4 外所有位都为 0，只要其他位有配置就判断失败。\n\n`|` 的结果几乎总是非 0，`^` 反映的是「是否不同」，都不能用来判断某一位。",
      "difficulty": 1,
      "tags": [
        "位运算",
        "寄存器"
      ]
    },
    {
      "id": "bit-005",
      "category": "C语言",
      "type": "multiple",
      "question": "关于嵌入式 C 中常见位运算的用途，下列说法正确的有？",
      "options": [
        {
          "key": "A",
          "text": "`n & 1` 能判断奇偶，结果为 1 表示 n 是奇数"
        },
        {
          "key": "B",
          "text": "`n >> 1` 对正数等价除 2，通常比除法指令更快"
        },
        {
          "key": "C",
          "text": "`n & (n-1)` 能消去最低位 1，可判断 2 的幂"
        },
        {
          "key": "D",
          "text": "位运算只能用于无符号数，对有符号数做移位会报错"
        }
      ],
      "answer": [
        "A",
        "B",
        "C"
      ],
      "explanation": "**A 正确。** 二进制最低位为 1 表示奇数，`n & 1` 单独取出 bit0，是判断奇偶最省的写法。\n\n**B 正确。** 右移一位在数值上等于除以 2（对正数、无符号数成立）。在资源受限的老内核上，移位是单周期操作，而除法可能调用软件库、耗时几十周期，所以寄存器/驱动代码偏爱移位。\n\n**C 正确。** `n & (n-1)` 会把 n 最右边那个 1 清掉；若结果为 0，说明 n 原本只有一个 1，即 n 是 2 的幂。这是经典位操作技巧。\n\n**D 错误。** 有符号数也能做位运算，不会报错；但对有符号负数右移，结果是「算术移位」还是「逻辑移位」由实现定义，可移植性差，所以涉及移位一般用无符号类型更稳妥。",
      "difficulty": 2,
      "tags": [
        "位运算",
        "技巧",
        "性能"
      ]
    },
    {
      "id": "bit-006",
      "category": "C语言",
      "type": "single",
      "question": "Cortex-M3/M4 的「位带（bit-banding）」机制主要解决什么问题？",
      "options": [
        {
          "key": "A",
          "text": "把 32 位数据压缩成 1 位存储，节省 SRAM 空间"
        },
        {
          "key": "B",
          "text": "用硬件自动完成位运算，主要是给浮点操作做加速"
        },
        {
          "key": "C",
          "text": "通过缓存寄存器值来加速读改写，但仍可能被中断给打断"
        },
        {
          "key": "D",
          "text": "把单个 bit 的读改写映射成一次原子写，避免中途被打断"
        }
      ],
      "answer": "D",
      "explanation": "**先看普通「读—改—写」的隐患。** 你用 `REG |= (1<<3)` 改一个标志位，这其实是「读寄存器→改这一位→写回」三步，中间若恰好来了中断、ISR 也改了同一个寄存器的其他位，主程序写回时可能覆盖掉 ISR 的修改，造成丢标志。\n\n**位带把它变成原子操作。** Cortex-M3/M4 划了一块位带区，并给每个 bit 配一个「别名地址」；对这个别名地址做一次普通的 32 位写，硬件就自动完成对目标 bit 的置 1/清 0，整个过程不可被中断打断，无需关中断。\n\n- 它不省存储、不加速取指、也与浮点无关。\n- 注意 Cortex-M0/M0+ 没有位带，移植时要留意。",
      "difficulty": 2,
      "tags": [
        "位带",
        "原子操作",
        "Cortex-M"
      ]
    },
    {
      "id": "kw-024",
      "category": "C语言",
      "type": "single",
      "question": "关于 `volatile`，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "volatile 让变量只能读不能写，写操作会报错"
        },
        {
          "key": "B",
          "text": "volatile 让变量自动加锁，多线程下绝对安全"
        },
        {
          "key": "C",
          "text": "volatile 只阻止编译器优化、保证真实读写，不保证原子性"
        },
        {
          "key": "D",
          "text": "volatile 保证访问原子性，操作不会被中断打断"
        }
      ],
      "answer": "C",
      "explanation": "**volatile 解决的是「编译器优化」问题，不是「并发原子性」问题。** 它告诉编译器：这个变量可能被硬件、中断或别的执行流改变，不要把它缓存进寄存器、不要合并或删除对它的访问，每次都老老实实地从内存读、向内存写。\n\n**但它不保证一条指令完成。** 比如在 32 位机上访问一个 64 位变量，往往要拆成两条 32 位指令，即使加了 volatile，这两条指令之间仍可能被中断打断，读到一半新一半旧的数据。\n\n**结论：** 要原子性还得靠关中断、位带或专用原子操作，volatile 只是必要条件、不是充分条件。",
      "difficulty": 2,
      "tags": [
        "volatile",
        "原子性",
        "编译器优化"
      ]
    },
    {
      "id": "kw-025",
      "category": "C语言",
      "type": "single",
      "question": "硬件状态寄存器常被声明为 `const volatile uint32_t SR;`，其中 `const volatile` 同时出现，含义是？",
      "options": [
        {
          "key": "A",
          "text": "volatile 会让 const 失效，变量变成可读写"
        },
        {
          "key": "B",
          "text": "const 禁止软件写，volatile 允许硬件改，两者不矛盾"
        },
        {
          "key": "C",
          "text": "const 与 volatile 含义冲突，同时写会编译报错"
        },
        {
          "key": "D",
          "text": "表示该变量在 Flash 和 RAM 中各存一份副本"
        }
      ],
      "answer": "B",
      "explanation": "**两个限定词管的是不同维度，所以能共存。**\n\n- `const` 是对「程序员」的约束：这个寄存器是只读的，软件不能给它赋值（强行写会编译报错），防止误操作。\n- `volatile` 是对「编译器」的约束：这个地址的内容会被硬件（比如收发、错误标志）自动改变，每次读取都要重新从硬件读，不能用缓存值。\n\n**典型场景：** 串口状态寄存器里的 RXNE、ORE 等标志，只能由硬件置位/清零，软件只能读，正好同时满足「只读」和「会突变」两个特征。",
      "difficulty": 2,
      "tags": [
        "const",
        "volatile",
        "寄存器"
      ]
    },
    {
      "id": "kw-026",
      "category": "C语言",
      "type": "single",
      "question": "下面两种声明，volatile 修饰的对象分别是什么？\n甲：`volatile uint8_t *p;`\n乙：`uint8_t * volatile p;`",
      "options": [
        {
          "key": "A",
          "text": "两种写法都不合法，volatile 不能这样搭配"
        },
        {
          "key": "B",
          "text": "甲修饰指针变量本身，乙修饰指针指向的数据"
        },
        {
          "key": "C",
          "text": "两者完全等价，volatile 位置不影响修饰对象"
        },
        {
          "key": "D",
          "text": "甲修饰指针指向的数据，乙修饰指针变量的本身"
        }
      ],
      "answer": "D",
      "explanation": "**从右往左读声明，看 volatile 紧邻谁。**\n\n- 甲 `volatile uint8_t *p`：volatile 靠近 `uint8_t`，修饰「指向的数据」。表示通过 p 读到的字节是易变的（典型如硬件寄存器），每次解引用都要真实读内存；但指针 p 本身可以被编译器优化。\n- 乙 `uint8_t * volatile p`：volatile 靠近 `p`，修饰「指针变量」。表示 p 这个地址值本身可能被改变，不能缓存；它指向的数据则是普通的。\n\n**记忆方法和 const 一样：** `const int *p` 是数据只读，`int *const p` 是指针固定，volatile 的位置规则完全相同。操作寄存器几乎都用第一种。",
      "difficulty": 3,
      "tags": [
        "volatile",
        "指针",
        "声明"
      ]
    },
    {
      "id": "kw-027",
      "category": "C语言",
      "type": "single",
      "question": "中断服务函数会修改全局标志 `flag`，主循环里 `while(!flag);` 等待。若 `flag` 忘记加 volatile，在较高优化等级下最可能发生？",
      "options": [
        {
          "key": "A",
          "text": "中断无法再修改 flag，因为它没加 volatile 保护"
        },
        {
          "key": "B",
          "text": "编译器把 flag 优化成只读一次的死循环，永远等不到置位"
        },
        {
          "key": "C",
          "text": "功能完全正常，volatile 在这个场景可有可无"
        },
        {
          "key": "D",
          "text": "编译器把 flag 自动置 1，循环立刻退出，功能正常"
        }
      ],
      "answer": "B",
      "explanation": "**站在编译器视角看这条循环。** 单看主程序，`while(!flag)` 里没有任何语句修改 flag，编译器在高优化下会认为「flag 不变，读一次就够了」，于是把它优化成：先读一次 flag，若为 0 就跳转到一个无条件死循环，根本不再回内存复查。\n\n**结果：** 即使中断把内存里的 flag 改成了 1，CPU 也不再去读，程序卡死在死循环。这类 bug 在低优化下正常、高优化下才暴露，非常隐蔽。\n\n**正确做法：** 主循环与 ISR 之间的共享变量必须 `volatile`；若还要保证多字节访问不被打断，再配合关中断等手段。",
      "difficulty": 2,
      "tags": [
        "volatile",
        "中断",
        "编译器优化"
      ]
    },
    {
      "id": "ptr-014",
      "category": "C语言",
      "type": "single",
      "question": "声明一个「函数指针数组」，数组每个元素都是指向 `int func(int)` 这类函数的指针，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "int arr[10](int);"
        },
        {
          "key": "B",
          "text": "int (*arr)(int)[10];"
        },
        {
          "key": "C",
          "text": "int *arr[10](int);"
        },
        {
          "key": "D",
          "text": "int (*arr[10])(int);"
        }
      ],
      "answer": "D",
      "explanation": "**从内向外拆。** `arr[10]` 说明 arr 是含 10 个元素的数组；`(*arr[10])` 说明每个元素是指针；`int ...(int)` 说明这些指针指向「接收一个 int、返回 int」的函数。这就是函数指针数组，也叫**转移表（jump table）**。\n\n**它在嵌入式里干嘛用？** 当你要根据一个编号（比如命令字、状态码）执行不同处理函数时，可以用 `arr[code](arg)` 直接索引调用，替代一长串 `switch-case`，命令解析器、协议分发经常这么写。\n\n其余选项的括号位置都不能正确表达「数组里装的是函数指针」。",
      "difficulty": 3,
      "tags": [
        "函数指针",
        "指针数组",
        "转移表"
      ]
    },
    {
      "id": "ptr-015",
      "category": "C语言",
      "type": "single",
      "question": "驱动里常见这种注册：`void uart_on_rx(void (*cb)(uint8_t));`，参数 `cb` 的本质和作用是？",
      "options": [
        {
          "key": "A",
          "text": "cb 是普通变量，用来暂存收到的字节数据，与调用无关"
        },
        {
          "key": "B",
          "text": "cb 是函数指针，把收数据后要执行的函数传给驱动，即回调"
        },
        {
          "key": "C",
          "text": "cb 是数组参数，驱动把收到的数据逐个写进该数组"
        },
        {
          "key": "D",
          "text": "cb 是返回 uint8_t 的函数，驱动调用它取得一个字节"
        }
      ],
      "answer": "B",
      "explanation": "**先看参数类型。** `void (*cb)(uint8_t)` 表示 cb 是一个指针，指向「接收 uint8_t、无返回值」的函数。\n\n**为什么驱动要这样设计？** 驱动本身不知道你收到一个字节后具体想干嘛（是存缓存、点灯还是解析协议），于是它只负责收发，把「收到数据」这个时机通过你注册进来的 cb 通知你。这就是**回调（callback）**，是分层解耦的核心手段。\n\n**好处：** 驱动不用改，换个应用只要换个回调函数即可。HAL 里的各种 `HAL_UART_RxCpltCallback` 全是这个套路。",
      "difficulty": 2,
      "tags": [
        "函数指针",
        "回调",
        "驱动分层"
      ]
    },
    {
      "id": "ptr-016",
      "category": "C语言",
      "type": "single",
      "question": "二维数组 `int a[3][4];`，用「数组指针」`int (*p)[4] = a;` 遍历，`p++` 之后指针移动的距离是？",
      "options": [
        {
          "key": "A",
          "text": "移动一整行，即 4 个 int、16 字节，指向 a[1]"
        },
        {
          "key": "B",
          "text": "移动一个元素，即 1 个 int、4 字节，指向 a[0][1]"
        },
        {
          "key": "C",
          "text": "类型不匹配不能赋值，数组指针并不能去指向这个二维数组"
        },
        {
          "key": "D",
          "text": "移动一个字节，指针按 char 步进到下一个内存地址"
        }
      ],
      "answer": "A",
      "explanation": "**关键理解 p 指向的「单位」是什么。** `int (*p)[4]` 表示 p 指向一个「含 4 个 int 的数组」，也就是二维数组的一整行。指针加 1 按它指向类型的大小前进，所以 `p++` 跨过 `4 × 4 = 16` 字节，正好落到下一行。\n\n**对比普通指针：** 若写成 `int *q = &a[0][0]; q++`，只移动一个 int（4 字节）。\n\n这就是为什么遍历二维数组要用「指向行的数组指针」，它的步进天然按行对齐，`p[i][j]` 就能访问第 i 行第 j 列。",
      "difficulty": 3,
      "tags": [
        "数组指针",
        "二维数组",
        "指针运算"
      ]
    },
    {
      "id": "ptr-017",
      "category": "C语言",
      "type": "single",
      "question": "`void *` 类型指针在嵌入式 C 中的典型用途，下列描述正确的是？",
      "options": [
        {
          "key": "A",
          "text": "它是通用指针，承载任意类型地址，用前再转成具体类型"
        },
        {
          "key": "B",
          "text": "它指向 void 类型数据，只能存地址 0，不能存别的"
        },
        {
          "key": "C",
          "text": "它不能做函数参数，只能用于函数内部的局部变量"
        },
        {
          "key": "D",
          "text": "它能直接解引用，编译器按 1 字节步长读取数据"
        }
      ],
      "answer": "A",
      "explanation": "**void* 是「无类型」地址。** 它只保存一个内存地址，不关心那里存的是 int、结构体还是寄存器，所以能统一承载任意类型的指针。`memcpy(void *dst, const void *src, ...)` 因此能拷贝任何数据。\n\n**使用规则：**\n\n1. 其他类型指针可以隐式转成 void*；\n2. 转回具体类型后才能解引用——因为编译器不知道 void* 的步长，直接 `*p` 会报错；\n3. 在 C 里 void* 也不能直接做指针运算（GCC 有扩展但不可移植）。\n\n驱动常用它存「用户私有数据」，再在回调里转回自己的结构体。",
      "difficulty": 2,
      "tags": [
        "void指针",
        "通用类型",
        "内存"
      ]
    },
    {
      "id": "ptr-018",
      "category": "C语言",
      "type": "single",
      "question": "对比 `char *p = \"abc\";` 和 `char a[] = \"abc\";`，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "a 指向只读常量、改它未定义；p 是栈上可写副本"
        },
        {
          "key": "B",
          "text": "p 和 a 完全等价，都能随意修改，没有任何区别"
        },
        {
          "key": "C",
          "text": "p 指向只读常量、改它未定义；a 是栈上可写副本"
        },
        {
          "key": "D",
          "text": "p 和 a 都不合法，字符串必须用 const 数组接收"
        }
      ],
      "answer": "C",
      "explanation": "**字符串字面量本身存放在只读常量区。** `char *p = \"abc\"` 只是让指针指向那个只读常量，通过 `p[0]='X'` 去改它属于未定义行为，在有内存保护的系统上会直接触发异常。\n\n**数组则是拷贝一份。** `char a[] = \"abc\"` 会在栈（或指定存储区）开辟空间，把字面量的内容复制进去，所以 `a[0]='X'` 是合法的，改的是自己的副本。\n\n**嵌入式提醒：** 单片机上常量一般落在 Flash，指针指向 Flash 而数组在 RAM，二者存储位置和可写性都不同，这也是为什么常量字符串用指针更省 RAM。",
      "difficulty": 2,
      "tags": [
        "字符串",
        "指针",
        "存储区"
      ]
    },
    {
      "id": "ptr-019",
      "category": "C语言",
      "type": "single",
      "question": "C99 关键字 `restrict`（如 `void f(int *restrict a, int *restrict b)`）向编译器做出的承诺是？",
      "options": [
        {
          "key": "A",
          "text": "它承诺无别名，编译器可据此做更激进的优化"
        },
        {
          "key": "B",
          "text": "它要求变量用寄存器实现，不能放在内存里"
        },
        {
          "key": "C",
          "text": "它在运行时检查越界，指针一旦出错会抛异常"
        },
        {
          "key": "D",
          "text": "它表示内容只读，通过该指针不能修改任何数据"
        }
      ],
      "answer": "A",
      "explanation": "**restrict 是给编译器的「无别名」承诺。** 编译器优化时最怕两个指针指向同一地址——改了 a 会不会影响 b 读到的值？为安全只能保守处理。加了 restrict 等于程序员保证：在这块内存的生命周期内，只有这个指针能访问它，没有别的别名。\n\n**收益：** 编译器可以把数据留在寄存器、重排指令，明显提升性能，`memcpy`、`memset` 的标准原型就用了 restrict。\n\n**风险：** 它只是承诺、不做运行时检查；如果你让两个 restrict 指针实际指向同一内存还去操作，结果未定义，要自己保证。",
      "difficulty": 3,
      "tags": [
        "restrict",
        "指针别名",
        "优化"
      ]
    },
    {
      "id": "ptr-020",
      "category": "C语言",
      "type": "single",
      "question": "函数 `void f(int *a, int *b){ *a=1; *b=2; return *a; }` 在编译器无法确定 a、b 是否同一地址时，会怎样影响优化？",
      "options": [
        {
          "key": "A",
          "text": "编译器直接报错，无法确定这两个指针之间的关系"
        },
        {
          "key": "B",
          "text": "编译器判定同类型指针不可能相等，直接缓存值 1"
        },
        {
          "key": "C",
          "text": "编译器保守重读 *a，因若 a==b，*b=2 已改它"
        },
        {
          "key": "D",
          "text": "编译器直接返回 1，无需考虑 a、b 相等的情况"
        }
      ],
      "answer": "C",
      "explanation": "**这就是「指针别名」阻碍优化的典型例子。** 如果调用时让 a 和 b 指向同一变量，执行 `*a=1` 后再 `*b=2`，那块内存最终是 2，函数应返回 2；只有 a、b 不同时才返回 1。\n\n**编译器无法跨函数知道实参关系**，为保证两种情况都正确，只能在 `return *a` 时老老实实地再读一次内存，没法把 1 缓存下来。\n\n**怎么帮它？** 若你确定两者不重叠，加 `restrict` 限定，编译器就敢直接用缓存值、生成更优代码。这也解释了为什么别名分析是 C 优化的关键。",
      "difficulty": 3,
      "tags": [
        "指针别名",
        "restrict",
        "优化"
      ]
    },
    {
      "id": "ptr-021",
      "category": "C语言",
      "type": "single",
      "question": "把函数指针作为参数传进另一个函数（如 `void work(void (*done)(void))`），这种设计在驱动分层中的主要价值是？",
      "options": [
        {
          "key": "A",
          "text": "它替代所有变量，减少程序的内存占用"
        },
        {
          "key": "B",
          "text": "它让上层注入行为，下层不依赖具体上层，实现解耦"
        },
        {
          "key": "C",
          "text": "它限制函数只能被调用一次，重复调用报错"
        },
        {
          "key": "D",
          "text": "它让函数执行更快，省去函数调用的开销"
        }
      ],
      "answer": "B",
      "explanation": "**这是回调/控制反转（IoC）的本质。** 下层通用模块（比如一个传输函数）负责通用流程，流程走到某个节点时，调用你通过函数指针传进来的 done，让上层决定具体动作。\n\n**为什么重要：** 下层代码因此不需要 `#include` 上层、也不认识具体业务，反过来由上层「注入」行为。这样下层可以被多个项目复用，单元测试时还能传入假的回调做验证。\n\n它不直接提速、也不省内存，价值在于**可复用和解耦**，是写可维护驱动的基本功。",
      "difficulty": 2,
      "tags": [
        "函数指针",
        "回调",
        "解耦"
      ]
    },
    {
      "id": "mem-011",
      "category": "C语言",
      "type": "single",
      "question": "32 位系统、默认按自然长度对齐，`struct S { char a; int b; char c; };` 中 `sizeof(struct S)` 最可能是？",
      "options": [
        {
          "key": "A",
          "text": "6"
        },
        {
          "key": "B",
          "text": "8"
        },
        {
          "key": "C",
          "text": "12"
        },
        {
          "key": "D",
          "text": "9"
        }
      ],
      "answer": "C",
      "explanation": "**对齐规则：每个成员的偏移量必须是自身大小的整数倍，结构体总大小还要是最大成员的整数倍。**\n\n- a 占 1 字节（偏移 0）；\n- b 是 int（4 字节），偏移 1 不合法，补 3 字节填充，b 放在偏移 4；\n- c 占 1 字节（偏移 8）；\n- 当前共 9 字节，最大成员是 4，向上取整到 4 的倍数，再补 3 字节，共 **12**。\n\n**为什么要对齐？** 32 位内核一次按 4 字节对齐访问最高效，未对齐数据可能要拆两次访问甚至触发异常，填充就是用少量空间换访问效率。",
      "difficulty": 2,
      "tags": [
        "内存对齐",
        "结构体",
        "sizeof"
      ]
    },
    {
      "id": "mem-012",
      "category": "C语言",
      "type": "single",
      "question": "用 `#pragma pack(1)` 让结构体按 1 字节紧凑对齐后，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "它没有任何影响，纯粹只是代码书写风格"
        },
        {
          "key": "B",
          "text": "它把所有成员都改成 1 字节类型，改变布局"
        },
        {
          "key": "C",
          "text": "它省掉填充、结构变小，但未对齐访问可能变慢"
        },
        {
          "key": "D",
          "text": "它增加填充、结构变大，访问速度反而更快"
        }
      ],
      "answer": "C",
      "explanation": "**pack(1) 强制 1 字节对齐，等于取消所有填充。** 好处是结构体布局和外部协议/硬件帧严格一致、不浪费空间，所以解析通信报文、映射硬件寄存器时常用。\n\n**代价：** 像 int 这类多字节成员可能落在非 4 字节对齐的地址上。Cortex-M 上未对齐访问要么由内核拆成多次、效率下降，个别指令或更严格的 RISC 架构会直接产生异常。\n\n**结论：** 紧凑结构体适合「必须与外部字节布局一致」的场景，普通内部数据结构保持默认对齐更安全高效。",
      "difficulty": 2,
      "tags": [
        "内存对齐",
        "pragma",
        "结构体"
      ]
    },
    {
      "id": "mem-013",
      "category": "C语言",
      "type": "single",
      "question": "用位域描述寄存器字段：`struct { uint32_t en:1; uint32_t mode:3; uint32_t :0; uint32_t flag:1; } r;`，下列关于位域的说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "位域按 bit 命名字段直观，但排列与编译器、端序相关"
        },
        {
          "key": "B",
          "text": "位域能保证各个编译器都生成完全相同的字节布局"
        },
        {
          "key": "C",
          "text": "`:0` 表示该字段占 0 位，在结构里没有任何作用"
        },
        {
          "key": "D",
          "text": "位域只能用于 8 位变量，不能描述 32 位寄存器"
        }
      ],
      "answer": "A",
      "explanation": "**位域让你直接给寄存器里的几个 bit 起名字。** `en:1` 占 1 位、`mode:3` 占 3 位，写 `r.en=1` 就等于改对应 bit，比手动掩码更直观，特别适合描述寄存器。\n\n**隐患在可移植性。** C 标准没有规定位域从左还是从右分配、跨存储单元时怎么填充，这些由编译器和大小端决定；`:0` 是强制对齐到下一个存储单元边界，不是「无作用」。\n\n**工程建议：** 同一工具链、固定芯片下用位域没问题；要做严格跨平台或与外部协议逐位对应时，显式掩码移位更可靠。",
      "difficulty": 3,
      "tags": [
        "位域",
        "寄存器",
        "可移植性"
      ]
    },
    {
      "id": "mem-014",
      "category": "C语言",
      "type": "single",
      "question": "已知 `uint32_t v = 0x12345678;`，通过 `uint8_t *p = (uint8_t*)&v;` 读到 `p[0] == 0x78`，可判断该系统是？",
      "options": [
        {
          "key": "A",
          "text": "无法判断端序，仅凭单个字节不足以确定排列"
        },
        {
          "key": "B",
          "text": "该系统不支持 32 位变量，无法这样转换"
        },
        {
          "key": "C",
          "text": "小端，低字节 0x78 存在低地址"
        },
        {
          "key": "D",
          "text": "大端，高字节 0x12 存在低地址"
        }
      ],
      "answer": "C",
      "explanation": "**端序回答的是「多字节数据的字节排列顺序」。**\n\n- 小端：最低有效字节（这里 0x78）放在最低地址，所以 `p[0]=0x78`；\n- 大端：最高有效字节（0x12）放在最低地址，`p[0]` 会是 0x12。\n\n**为什么嵌入式要懂它？** 不同芯片端序可能不同，通信总线上字节是按顺序发的，若两端理解不一致，多字节数据就会解析错。STM32（Cortex-M）默认是小端；网络协议常用大端，所以有「网络字节序」一说。",
      "difficulty": 2,
      "tags": [
        "大小端",
        "字节序",
        "通信"
      ]
    },
    {
      "id": "mem-015",
      "category": "C语言",
      "type": "single",
      "question": "在函数里先后定义两个局部变量，通常后定义的变量地址比先定义的更小，这反映了栈的什么特征？",
      "options": [
        {
          "key": "A",
          "text": "栈向高地址生长，每压入变量栈指针就往上走"
        },
        {
          "key": "B",
          "text": "局部变量地址由变量名长度决定，与栈无关"
        },
        {
          "key": "C",
          "text": "栈向低地址生长，每压入变量栈指针就往下走"
        },
        {
          "key": "D",
          "text": "局部变量存在 Flash 中，地址由链接器固定"
        }
      ],
      "answer": "C",
      "explanation": "**Cortex-M 的栈是「满递减」（full descending）。** 栈指针 SP 初始指向栈区最高地址，每分配局部变量、保存返回地址，SP 就向低地址移动，所以后入栈的变量地址更低。\n\n**理解栈方向的意义：**\n\n1. 解释了为什么局部数组越界（往高地址写）会踩到调用者的栈帧、返回地址；\n2. 操作系统/RTOS 初始化任务栈时要按这个方向布局；\n3. 函数返回时 SP 加回，栈帧自动回收。\n\n注意具体变量布局仍由编译器决定，这里讲的是栈的整体生长方向。",
      "difficulty": 2,
      "tags": [
        "栈",
        "栈方向",
        "函数调用"
      ]
    },
    {
      "id": "mem-016",
      "category": "C语言",
      "type": "multiple",
      "question": "下列哪些是栈溢出（stack overflow）的常见原因或典型现象？",
      "options": [
        {
          "key": "A",
          "text": "局部大数组、深调用链超过预留栈大小"
        },
        {
          "key": "B",
          "text": "递归过深或无终止，每层压栈耗尽空间"
        },
        {
          "key": "C",
          "text": "局部数组写越界，踩坏相邻栈数据或返回地址"
        },
        {
          "key": "D",
          "text": "全局变量定义过多，占用栈空间导致溢出"
        }
      ],
      "answer": [
        "A",
        "B",
        "C"
      ],
      "explanation": "**栈空间是预先固定、通常不大的一块。** A、B、C 都让实际使用超过它：\n\n- 局部数组越界会沿栈破坏其他数据，最危险的是覆盖返回地址，函数返回时跳到非法地址，常表现为 HardFault、随机复位；\n- 递归每层都压入栈帧，没有终止条件会迅速耗尽栈；\n- 大局部数组、深调用链同理。\n\n**D 不属于。** 全局变量放在 RAM 的全局区，不占栈，它过多导致的是 RAM 不够，而不是栈溢出。\n\n**排查：** 可开栈检查/金丝雀（canary）、估算最坏调用深度、用 MSP/PSP 水位线统计实际栈用量。",
      "difficulty": 2,
      "tags": [
        "栈溢出",
        "HardFault",
        "递归"
      ]
    },
    {
      "id": "mem-017",
      "category": "C语言",
      "type": "single",
      "question": "一台长期上电、几乎不重启的嵌入式设备，若驱动里每次事件都 `malloc` 却没有对应 `free`，最主要的后果是？",
      "options": [
        {
          "key": "A",
          "text": "内存会自动回收，设备长期运行也没有影响"
        },
        {
          "key": "B",
          "text": "Flash 被写满，程序的代码区域被占用"
        },
        {
          "key": "C",
          "text": "程序会立刻死机，第一次泄漏之后就无法运行"
        },
        {
          "key": "D",
          "text": "堆被持续占用、可用内存下降，最终返回 NULL"
        }
      ],
      "answer": "D",
      "explanation": "**内存泄漏在嵌入式上比 PC 更致命。** PC 程序退出后系统回收内存，而嵌入式设备可能连续运行数月，泄漏的堆不会自动归还，可用堆单调下降，直到某次 `malloc` 拿不到内存返回 NULL；若没检查返回值就解引用，会直接 HardFault。\n\n**为什么强调配对管理：** 谁申请谁释放，异常分支（提前 return、错误处理）也别忘了 free。\n\n**更稳的做法：** 资源受限、要求确定性行为的场景，常改用静态分配或内存池，避免运行时反复 malloc，这也符合安全规范（如 MISRA C 对动态内存的限制）。",
      "difficulty": 2,
      "tags": [
        "内存泄漏",
        "malloc",
        "堆"
      ]
    },
    {
      "id": "typ-001",
      "category": "C语言",
      "type": "single",
      "question": "嵌入式代码普遍用 `uint32_t`、`int16_t` 这类类型而不是直接写 `int`，主要原因是？",
      "options": [
        {
          "key": "A",
          "text": "int 宽度随平台变，固定宽度类型保证位数明确"
        },
        {
          "key": "B",
          "text": "stdint 类型占用的 Flash 空间更少"
        },
        {
          "key": "C",
          "text": "int 不能用于寄存器，只能用 stdint 类型"
        },
        {
          "key": "D",
          "text": "stdint 类型运行速度一定比 int 更快"
        }
      ],
      "answer": "A",
      "explanation": "**裸 `int` 的宽度是实现定义的。** 它在 8/16 位老平台可能是 16 位，在 32 位 Cortex-M 上是 32 位，同一份代码换平台，取值范围、结构体大小、通信帧长度都会变，容易出 bug。\n\n**stdint.h 把宽度写死。** `uint32_t` 一定是无符号 32 位、`int16_t` 一定是有符号 16 位，位数和范围明确，操作寄存器、定义协议字段时尤其关键。\n\n**配套还有最值宏**（UINT32_MAX 等）和用于地址的 `uintptr_t`，让代码可移植、意图清晰。",
      "difficulty": 1,
      "tags": [
        "stdint",
        "可移植性",
        "数据类型"
      ]
    },
    {
      "id": "typ-002",
      "category": "C语言",
      "type": "single",
      "question": "`uint8_t x = 255; x = x + 1;` 执行后 x 的值是？",
      "options": [
        {
          "key": "A",
          "text": "程序崩溃，运行时会检测到溢出错误"
        },
        {
          "key": "B",
          "text": "保持 255，加法结果被丢弃不变"
        },
        {
          "key": "C",
          "text": "0，无符号按模 2^8 回绕，溢出良定义"
        },
        {
          "key": "D",
          "text": "256，变量自动扩展成更宽的类型"
        }
      ],
      "answer": "C",
      "explanation": "**无符号整数溢出是「良定义」的。** 数学上按模 \\(2^N\\) 计算，8 位最大 255，加 1 超出范围就回绕到 0，进位被丢弃。\n\n**这既是特性也是坑：** 计数器、定时器溢出回绕是正常机制；但如果用无符号变量做减法判断，回绕可能让条件判断出错（比如比较两个时间戳）。\n\n**对比有符号：** 有符号整数溢出是「未定义行为」，编译器可以任意处理，两者性质完全不同，不能混为一谈。",
      "difficulty": 1,
      "tags": [
        "无符号",
        "整数回绕",
        "溢出"
      ]
    },
    {
      "id": "typ-003",
      "category": "C语言",
      "type": "single",
      "question": "关于有符号整数溢出（如 `int i = INT_MAX; i + 1;`），下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "和无符号一样按模计算，行为良定义"
        },
        {
          "key": "B",
          "text": "一定得到 INT_MIN，结果可以放心依赖"
        },
        {
          "key": "C",
          "text": "未定义行为，标准不规定，优化下结果不可预期"
        },
        {
          "key": "D",
          "text": "会触发硬件中断，由内核捕获异常"
        }
      ],
      "answer": "C",
      "explanation": "**有符号溢出是未定义行为，不是简单的补码回绕。** 虽然多数机器用补码、实际可能看到 INT_MIN，但标准故意不规定，编译器可以假设「有符号运算不会溢出」来做优化（比如推断循环条件恒成立），导致高优化下结果与直觉不符。\n\n**工程做法：**\n\n1. 不要依赖溢出后的取值；\n2. 运算前做范围检查，或用更宽的类型；\n3. 编译器可开 `-fwrapv` 把它定义成补码回绕、或 `-ftrapv` 在溢出时陷阱，便于调试。",
      "difficulty": 2,
      "tags": [
        "有符号",
        "未定义行为",
        "溢出"
      ]
    },
    {
      "id": "typ-004",
      "category": "C语言",
      "type": "single",
      "question": "在 32 位系统下，`if (-1 > 1u)` 这个条件的结果是？",
      "options": [
        {
          "key": "A",
          "text": "编译报错，有符号与无符号不能比较"
        },
        {
          "key": "B",
          "text": "为假，-1 在数学上显然小于 1"
        },
        {
          "key": "C",
          "text": "结果随机，取决于运行时的内存状态"
        },
        {
          "key": "D",
          "text": "为真，-1 转无符号变成很大的正数"
        }
      ],
      "answer": "D",
      "explanation": "**陷阱在「常用算术转换」。** 当有符号和无符号数混算，且无符号类型不窄于有符号时，有符号操作数会被转成无符号。`-1` 转成 `unsigned` 后按补码变成全 1，即 \\(2^{32}-1 = 4294967295\\)，自然大于 1，所以条件为真。\n\n**这是非常隐蔽的 bug 来源。** 比如 `if (len > some_unsigned)` 或循环里有符号无符号混用，结果可能和数学直觉完全相反，还常伴随编译器警告。\n\n**预防：** 保持比较两边类型一致，长度/计数变量习惯用无符号或统一用有符号并留意警告。",
      "difficulty": 2,
      "tags": [
        "隐式转换",
        "无符号",
        "类型陷阱"
      ]
    },
    {
      "id": "typ-005",
      "category": "C语言",
      "type": "single",
      "question": "判断两个浮点数是否相等，为什么不建议直接写 `if (f1 == f2)`？",
      "options": [
        {
          "key": "A",
          "text": "浮点有误差，应判断差值是否小于 epsilon"
        },
        {
          "key": "B",
          "text": "浮点比较一定会得到错误结果，不能使用"
        },
        {
          "key": "C",
          "text": "C 语言不支持浮点的 == 运算，会报错"
        },
        {
          "key": "D",
          "text": "浮点数只能转换成整数之后才能做比较"
        }
      ],
      "answer": "A",
      "explanation": "**很多小数无法用二进制浮点精确表示。** 加上运算过程中的舍入误差，两条路径算出的「理论相等」结果，实际可能差 \\(10^{-7}\\) 量级，直接 `==` 就判定不等。\n\n**正确做法：** 比较距离，`if (fabs(f1 - f2) < EPS)`，EPS 按场景选合适阈值；判断是否接近 0 同理。\n\n**嵌入式提醒：** 没 FPU 的内核上浮点由软件模拟、很慢且代码量大，能用定点（Q 格式）就别用浮点；真要用浮点，比较方式和性能都要考虑。",
      "difficulty": 2,
      "tags": [
        "浮点",
        "epsilon",
        "比较"
      ]
    },
    {
      "id": "pp-012",
      "category": "C语言",
      "type": "single",
      "question": "宏 `#define SQ(x) x*x`，调用 `int a=3; int b=SQ(a+1);`，b 的实际结果是？",
      "options": [
        {
          "key": "A",
          "text": "7，替换成 a+1*a+1，按优先级先算乘法"
        },
        {
          "key": "B",
          "text": "9，宏只对参数求值一次，得到 a^2"
        },
        {
          "key": "C",
          "text": "4，宏按加法结果直接返回，得到 a+1"
        },
        {
          "key": "D",
          "text": "16，宏先算参数再平方，得到 (a+1)^2"
        }
      ],
      "answer": "A",
      "explanation": "**宏是「纯文本替换」，不会先算参数、也不管优先级。** `SQ(a+1)` 被原样替换成 `a+1*a+1`，按运算优先级先算乘法：`3 + (1*3) + 1 = 7`，而不是期望的 `(3+1)²=16`。\n\n**这暴露宏的两类典型问题：**\n\n1. 没给参数加括号，优先级被破坏；\n2. 若参数带自增等副作用，可能被多次求值。\n\n**正确写法：** `#define SQ(x) ((x)*(x))`，整体和每个参数都加括号。更复杂的逻辑优先用 `static inline` 函数，它有类型检查、参数只求值一次。",
      "difficulty": 2,
      "tags": [
        "宏",
        "文本替换",
        "副作用"
      ]
    },
    {
      "id": "pp-013",
      "category": "C语言",
      "type": "single",
      "question": "多语句宏常被 `do { ... } while(0)` 包裹，最主要的原因是？",
      "options": [
        {
          "key": "A",
          "text": "让宏成为一条语句，加分号安全，if/else 不出错"
        },
        {
          "key": "B",
          "text": "让宏里的代码循环执行，直到条件为假时才会停止"
        },
        {
          "key": "C",
          "text": "防止宏被重复定义，链接时只保留其中的一份"
        },
        {
          "key": "D",
          "text": "提高宏的运行速度，省去函数调用的额外开销"
        }
      ],
      "answer": "A",
      "explanation": "**问题源于裸的多语句宏。** 若宏写成 `{ a(); b(); }`，在 `if(x) MY_MACRO(); else ...` 里，宏展开后的分号会让语句结构错乱，else 找不到匹配的 if。\n\n**do-while(0) 巧妙解决。** 它整体是一个循环语句，但条件恒为 0、只执行一次，调用处写 `MY_MACRO();` 正好是一条带分号的合法语句，在任何 if/else 后面都安全，且没有真正的循环开销（编译器会优化掉）。\n\n这是 Linux 内核等代码里封装多语句宏的标准写法。",
      "difficulty": 2,
      "tags": [
        "宏",
        "do-while",
        "语句封装"
      ]
    },
    {
      "id": "pp-014",
      "category": "C语言",
      "type": "single",
      "question": "预处理运算符 `#` 和 `##` 的作用分别是？",
      "options": [
        {
          "key": "A",
          "text": "# 把参数字符串化，## 拼接两个记号"
        },
        {
          "key": "B",
          "text": "# 做数学运算，## 做类型转换"
        },
        {
          "key": "C",
          "text": "# 是注释符号，## 是逻辑与运算"
        },
        {
          "key": "D",
          "text": "# 包含头文件，## 用于条件编译"
        }
      ],
      "answer": "A",
      "explanation": "**这两个是预处理阶段的专用运算符。**\n\n- `#x`：把宏参数字符串化，`#define STR(x) #x`，则 `STR(hello)` 展开成 `\"hello\"`，常用于把变量名/错误码转成日志文本；\n- `a##b`：记号拼接，`#define REG(n) UART##n`，则 `REG(1)` 拼成 `UART1`，常用于按编号生成寄存器名或符号。\n\n**注意它们在预处理期工作**，拼接结果必须构成合法记号，否则编译报错；理解它们能看懂很多底层宏和寄存器定义。",
      "difficulty": 3,
      "tags": [
        "预处理",
        "字符串化",
        "记号拼接"
      ]
    },
    {
      "id": "pp-015",
      "category": "C语言",
      "type": "single",
      "question": "用 `#ifdef DEBUG ... #else ... #endif` 包住调试打印，这种条件编译的典型好处是？",
      "options": [
        {
          "key": "A",
          "text": "运行时自动判断程序是否出错并切换"
        },
        {
          "key": "B",
          "text": "替代 if 语句，主要为提高可读性"
        },
        {
          "key": "C",
          "text": "条件里的代码永远不会被编译"
        },
        {
          "key": "D",
          "text": "按是否定义宏切换代码，发布版可彻底去掉"
        }
      ],
      "answer": "D",
      "explanation": "**条件编译在预处理阶段决定保留哪段代码。** 定义了 DEBUG 就编入调试打印，不定义时，那部分源码连编译都不参与，最终二进制里完全不存在，零开销，适合 Flash 紧张的单片机。\n\n**和普通 if 的区别：** 普通 if 的两个分支一般都要编译、占用空间，运行时才选择；条件编译是编译期裁剪。\n\n**常见用途：** 调试开关、按芯片型号/平台裁剪功能、头文件守卫，HAL 里大量用它区分不同系列。",
      "difficulty": 1,
      "tags": [
        "条件编译",
        "调试",
        "裁剪"
      ]
    },
    {
      "id": "pp-016",
      "category": "C语言",
      "type": "single",
      "question": "可变参数宏 `#define LOG(fmt, ...) printf(fmt, __VA_ARGS__)` 中 `__VA_ARGS__` 代表？",
      "options": [
        {
          "key": "A",
          "text": "代表一个固定的全局变量的名称"
        },
        {
          "key": "B",
          "text": "代表该函数被调用时的返回值"
        },
        {
          "key": "C",
          "text": "代表当前源文件的文件名称"
        },
        {
          "key": "D",
          "text": "代表省略号对应的可变参数，整体替换"
        }
      ],
      "answer": "D",
      "explanation": "**`__VA_ARGS__` 承接宏定义里 `...` 的全部实参。** 这样 `LOG(\"x=%d\", x)` 展开时，`__VA_ARGS__` 被替换成 `x`，从而能像 printf 一样接收任意数量参数，统一封装日志输出。\n\n**工程价值：** 可以在宏里统一加级别、文件名、行号（`__FILE__`、`__LINE__`），再用条件编译一键关闭所有日志。\n\n**注意：** 当可变参数个数为 0 时，某些编译器会留下多余逗号，C99 之后可用 `##__VA_ARGS__`（GCC 扩展）或 `__VA_OPT__`（C20）处理。",
      "difficulty": 3,
      "tags": [
        "可变参数宏",
        "日志",
        "VA_ARGS"
      ]
    },
    {
      "id": "isr-001",
      "category": "C语言",
      "type": "single",
      "question": "一个函数要能被主循环和多个中断安全地「同时」调用（即可重入），它必须满足的核心条件是？",
      "options": [
        {
          "key": "A",
          "text": "函数体里面不能定义任何的局部变量"
        },
        {
          "key": "B",
          "text": "必须用 inline 关键字定义"
        },
        {
          "key": "C",
          "text": "不依赖静态/全局可变状态，状态由参数栈提供"
        },
        {
          "key": "D",
          "text": "函数内部不能调用其他的任何函数"
        }
      ],
      "answer": "C",
      "explanation": "**可重入的关键是「每次调用各自独立、互不共享可变状态」。** 栈上的局部变量每次调用都有独立副本，所以用局部变量、由参数传入数据是安全的；危险的是 static 局部变量和全局变量——它们只有一份，若调用进行到一半被中断、中断里又调用同一函数，就会互相踩这份共享状态。\n\n**B、C、D 都不是必要条件。** 局部变量、调用别的函数都可以，只要被调用的也是可重入的。\n\n写中断会用到的工具函数时，按这个标准设计，才能避免偶发的难查 bug。",
      "difficulty": 2,
      "tags": [
        "可重入",
        "中断",
        "函数设计"
      ]
    },
    {
      "id": "isr-002",
      "category": "C语言",
      "type": "single",
      "question": "中断服务函数里通常不应该直接调用 `printf`、`malloc`、`strtok` 这类函数，主要原因是？",
      "options": [
        {
          "key": "A",
          "text": "这些函数的代码太长，Flash 放不下"
        },
        {
          "key": "B",
          "text": "C 规定 ISR 只能调用 void 函数"
        },
        {
          "key": "C",
          "text": "它们会自动关闭系统的所有中断使能位"
        },
        {
          "key": "D",
          "text": "它们不可重入且可能阻塞，破坏状态或久停留"
        }
      ],
      "answer": "D",
      "explanation": "**ISR 要求快进快出、且调用的代码可重入。**\n\n- `malloc` 操作全局堆、带内部锁，`strtok` 用静态指针记录上次位置，`printf` 内部有缓冲/状态，它们都不可重入：若主程序正在执行时被中断、ISR 又调用，共享状态会被破坏；\n- 这类函数还可能阻塞或耗时很长，违背中断要短的原则。\n\n**正确做法：** ISR 里只做置标志、读/写数据、唤醒任务等轻量动作，把打印、复杂处理放到主循环或任务里，根据标志再执行。",
      "difficulty": 2,
      "tags": [
        "中断",
        "可重入",
        "ISR"
      ]
    },
    {
      "id": "isr-003",
      "category": "C语言",
      "type": "single",
      "question": "启动文件/HAL 里的中断处理函数常带 `__weak` 弱定义，用户再写一个同名函数即可生效，这利用了什么机制？",
      "options": [
        {
          "key": "A",
          "text": "弱符号机制，有强符号用强的，没有用弱的"
        },
        {
          "key": "B",
          "text": "这是 C 语言里的函数重载机制"
        },
        {
          "key": "C",
          "text": "弱符号在运行时会自动进行重命名"
        },
        {
          "key": "D",
          "text": "弱定义让函数不被编译进最终二进制"
        }
      ],
      "answer": "A",
      "explanation": "**符号分强弱，链接器优先强符号。** 启动文件给每个中断向量配一个 `__weak` 的空函数（往往是死循环或直接返回），保证向量表总有合法入口；当你在自己的 .c 里写一个同名的普通（强）函数，链接器就用你的实现覆盖弱的，无需改启动文件。\n\n**好处：** 没用到的中断有安全兜底，用到的直接写同名 ISR 即可，这也是 HAL 回调可被用户重写的原理。\n\n注意它和 C++ 重载无关，C 里同名强定义只能有一个，否则会报重复定义。",
      "difficulty": 2,
      "tags": [
        "弱符号",
        "weak",
        "链接"
      ]
    },
    {
      "id": "isr-004",
      "category": "C语言",
      "type": "single",
      "question": "C 程序里初始化的全局变量和未初始化的全局变量，在启动时分别由谁、怎么处理？",
      "options": [
        {
          "key": "A",
          "text": "未初始化全局变量值随机，不能假设其初值为 0"
        },
        {
          "key": "B",
          "text": "全局变量都存在 Flash，运行时不占 RAM"
        },
        {
          "key": "C",
          "text": "由 main 里的语句逐个地进行初始化的处理"
        },
        {
          "key": "D",
          "text": "启动代码复制 .data、清零 .bss 进 main"
        }
      ],
      "answer": "D",
      "explanation": "**这正是「启动文件」在 main 之前干的核心工作。**\n\n- 有初值的全局/静态变量属于 `.data`：初值存在 Flash，上电后启动代码把它复制到 RAM 对应位置；\n- 未初始化的属于 `.bss`：不占 Flash 数据，启动代码把这整块 RAM 清零，所以它们默认是 0 而不是随机值。\n\n**理解它的意义：** 解释了全局变量为什么有确定初值、为什么 C 程序不是一上电就直接进 main；也能看懂链接脚本里 .data/.bss 的布局和启动流程。",
      "difficulty": 2,
      "tags": [
        "启动文件",
        "data段",
        "bss段"
      ]
    },
    {
      "id": "isr-005",
      "category": "C语言",
      "type": "single",
      "question": "把一个函数或全局变量声明为 `static`，从「链接/可见性」角度，它的作用是？",
      "options": [
        {
          "key": "A",
          "text": "延长变量的初始化所需的时间长度"
        },
        {
          "key": "B",
          "text": "限制作用域在本文件，对外不可见，避免冲突"
        },
        {
          "key": "C",
          "text": "让变量放进 Flash 中，只能读不能写"
        },
        {
          "key": "D",
          "text": "让函数能够被多个文件重复地定义"
        }
      ],
      "answer": "B",
      "explanation": "**static 有两层含义，这里讲文件作用域。** 顶层（函数外）的 static 给符号「内部链接」属性：它只在本编译单元（.c 文件）可见，别的文件即使 extern 也访问不到，也不会和别的文件里同名符号冲突。\n\n**工程价值：** 模块内部的辅助函数、私有变量用 static 藏起来，对外只暴露必要接口，是 C 里实现封装、减少命名污染的主要手段。\n\n（static 用在局部变量上则是另一层：延长生命周期、只初始化一次，注意区分。）",
      "difficulty": 1,
      "tags": [
        "static",
        "文件作用域",
        "封装"
      ]
    },
    {
      "id": "arch-001",
      "category": "单片机",
      "type": "single",
      "question": "单片机（MCU）和通用微处理器/CPU 最本质的区别是？",
      "options": [
        {
          "key": "A",
          "text": "MCU 把内核 RAM Flash 外设集成在一颗芯片"
        },
        {
          "key": "B",
          "text": "MCU 只能做数学运算，不能控制任何的外设"
        },
        {
          "key": "C",
          "text": "MCU 内部没有 CPU，靠逻辑门直接工作"
        },
        {
          "key": "D",
          "text": "MCU 必须外接内存和所有外设才能够正常运行"
        }
      ],
      "answer": "A",
      "explanation": "**通用 CPU 只是一颗「运算核心」**，要配外部内存、硬盘、各种接口芯片才能组成系统；而 MCU（Microcontroller Unit，微控制器）走「片上系统」思路，把内核、程序 Flash、数据 SRAM、时钟复位、GPIO/UART/SPI/I2C/定时器/ADC 等都集成进同一颗芯片。\n\n**为什么嵌入式爱用它：** 体积小、成本低、功耗低、可靠性高，一颗芯片加晶振（有的连晶振都内置）和电源就能跑控制程序，这正是 STM32 这类芯片的形态。",
      "difficulty": 1,
      "tags": [
        "MCU",
        "架构",
        "片上集成"
      ]
    },
    {
      "id": "arch-002",
      "category": "单片机",
      "type": "single",
      "question": "STM32（Cortex-M）在取指令和读数据上采用的结构特点是？",
      "options": [
        {
          "key": "A",
          "text": "指令和数据共用同一个寄存器存放"
        },
        {
          "key": "B",
          "text": "哈佛结构，指令和数据有独立总线，可同时访问"
        },
        {
          "key": "C",
          "text": "冯诺依曼结构，指令和数据共用一条总线"
        },
        {
          "key": "D",
          "text": "无总线结构，靠无线方式传输指令数据"
        }
      ],
      "answer": "B",
      "explanation": "**冯诺依曼结构**指令和数据共用一条总线、同一存储空间，取指和访存要排队；**哈佛结构**给指令和数据配独立总线，Cortex-M 经 ICode/DCode 总线可同时取指令和读数据，配合流水线提高效率。\n\n**实际细节：** Cortex-M 对程序员呈现统一的 4GB 地址空间（指令、数据、外设都在里面），但内核内部总线是哈佛式的，属于「物理哈佛、逻辑统一编址」。\n\n理解这点有助于看懂参考手册里 ICode、DCode、AHB、APB 几条总线的分工。",
      "difficulty": 2,
      "tags": [
        "哈佛结构",
        "总线",
        "Cortex-M"
      ]
    },
    {
      "id": "arch-003",
      "category": "单片机",
      "type": "single",
      "question": "「存储器映射 I/O（Memory-Mapped I/O）」指的是？",
      "options": [
        {
          "key": "A",
          "text": "外设寄存器占用固定地址，用普通访存指令操作"
        },
        {
          "key": "B",
          "text": "外设要用一套独立于内存的专用指令来访问"
        },
        {
          "key": "C",
          "text": "把内存当作一个输出设备来进行使用"
        },
        {
          "key": "D",
          "text": "外设数据会自动映射到 Flash 里保存"
        }
      ],
      "answer": "A",
      "explanation": "**Cortex-M 用统一编址。** 整个 4GB 地址空间被划分成代码区、SRAM 区、外设区、系统区等；每个外设的寄存器都占用外设区里的一个固定地址。\n\n**好处：** 不需要专门的 I/O 指令，对一个地址做读写，就等于读写对应外设寄存器。比如往某个 UART 数据寄存器地址写一个字节，就启动了发送。\n\n**这也是 C 能直接操作硬件的基础：** 用指针指向那个地址（`*(volatile uint32_t*)0x40000000`），配合结构体按地址排列，就有了 CMSIS 里 `USART1->DR` 这种写法。",
      "difficulty": 2,
      "tags": [
        "存储器映射",
        "内存映射IO",
        "寄存器"
      ]
    },
    {
      "id": "arch-004",
      "category": "单片机",
      "type": "single",
      "question": "STM32 外设寄存器大多是 32 位，关于它的含义，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "32 位指寄存器有 32 个物理的引脚"
        },
        {
          "key": "B",
          "text": "寄存器必须一次写满 32 位，不能只改一位"
        },
        {
          "key": "C",
          "text": "一个地址对应 32 bit，各 bit 组控制功能"
        },
        {
          "key": "D",
          "text": "一个寄存器只能存一个数据，不能按位去控制"
        }
      ],
      "answer": "C",
      "explanation": "**寄存器是按位组织的控制单元。** 一个 32 位寄存器里，可能 bit0 是使能、bit[2:1] 是模式选择、bit5 是中断标志，剩余位保留。所以配置外设本质上就是操作这些 bit，这也是为什么要用位运算精确改某一位而不影响其他位。\n\n**访问宽度：** 多数 32 位寄存器支持 32 位访问，部分也支持 16/8 位，手册会标注；保留位要按手册要求写 0，不能随意填。\n\n读懂「寄存器位表」是看数据手册、写底层驱动的核心技能。",
      "difficulty": 1,
      "tags": [
        "寄存器",
        "32位",
        "位域"
      ]
    },
    {
      "id": "arch-005",
      "category": "单片机",
      "type": "single",
      "question": "时钟周期（clock cycle）的准确含义是？",
      "options": [
        {
          "key": "A",
          "text": "CPU 访问一次硬盘所需要的时间"
        },
        {
          "key": "B",
          "text": "完成一次函数调用所需要的时间"
        },
        {
          "key": "C",
          "text": "执行完一条指令所需要的时间"
        },
        {
          "key": "D",
          "text": "时钟一个完整振荡的时间，等于频率的倒数"
        }
      ],
      "answer": "D",
      "explanation": "**时钟是周期性方波。** 若主频 72 MHz，每秒 7200 万个周期，一个时钟周期就是 \\(1/72\\text{MHz} \\approx 13.9\\text{ns}\\)。数字电路里的触发器在时钟沿动作，所以一切动作都以时钟周期为基本节拍。\n\n**几个周期概念的关系：**\n\n- 时钟周期：最小单位；\n- 机器周期（老 8051 概念）：完成一个基本操作要的若干时钟周期；\n- 指令周期：执行一条指令要的若干时钟周期。\n\nCortex-M 是 RISC，多数简单指令 1 个时钟周期即可完成。",
      "difficulty": 1,
      "tags": [
        "时钟周期",
        "时序",
        "频率"
      ]
    },
    {
      "id": "arch-006",
      "category": "单片机",
      "type": "single",
      "question": "为什么说 STM32（Cortex-M）没有固定不变的「机器周期」，衡量速度用 MIPS/MHz？",
      "options": [
        {
          "key": "A",
          "text": "机器周期由外接的晶振决定且保持着恒定"
        },
        {
          "key": "B",
          "text": "Cortex-M 没有时钟，无法计算周期"
        },
        {
          "key": "C",
          "text": "所有指令都精确地等于 12 个时钟周期"
        },
        {
          "key": "D",
          "text": "RISC 流水线指令多 1 周期，访存分支多周期"
        }
      ],
      "answer": "D",
      "explanation": "**老 8051 是 CISC**，固定「12 个时钟周期 = 1 机器周期」；Cortex-M 是 RISC + 流水线，简单指令（MOV、ADD）平均约 1 周期，但访问内存、跳转、乘法等要多个周期，Flash 等待状态、总线竞争也会影响，所以不存在统一机器周期。\n\n**MIPS/MHz 表示平均效率。** Cortex-M3 约 1.25 MIPS/MHz，即每 MHz 主频平均每秒执行约 125 万条指令，72 MHz 下约 90 MIPS，这是工程上的平均估算，不是每条指令的精确周期。",
      "difficulty": 2,
      "tags": [
        "机器周期",
        "MIPS",
        "流水线",
        "RISC"
      ]
    },
    {
      "id": "arch-007",
      "category": "单片机",
      "type": "single",
      "question": "STM32 内部 AHB 和 APB 总线的分工，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "AHB 高速接内核 DMA，APB 桥接低速外设"
        },
        {
          "key": "B",
          "text": "AHB 和 APB 是两根普通的 GPIO"
        },
        {
          "key": "C",
          "text": "APB 比 AHB 更快，专门用来接 CPU"
        },
        {
          "key": "D",
          "text": "所有外设都直接接在内核上，不经过总线"
        }
      ],
      "answer": "A",
      "explanation": "**总线按速度分层。** AHB（Advanced High-performance Bus）连接内核、DMA、高速模块；APB（Advanced Peripheral Bus）经总线桥接 UART、I2C、定时器等外设，降低功耗和复杂度。\n\n**以 STM32F1 为例：** APB2 最高 72 MHz，接高速 GPIO、USART1、ADC 等；APB1 最高 36 MHz，接 USART2/3、I2C、通用定时器等。\n\n**实用意义：** 配置外设时钟、波特率、定时器时要知道它挂在哪条总线、当前 PCLK 频率是多少，因为分频计算都基于对应总线时钟。",
      "difficulty": 2,
      "tags": [
        "AHB",
        "APB",
        "总线",
        "时钟"
      ]
    },
    {
      "id": "arch-008",
      "category": "单片机",
      "type": "single",
      "question": "关于 ARM Cortex-M 内核和 ST 等芯片厂商的关系，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "ARM 设计并授权内核，厂商加外设存储做成芯片"
        },
        {
          "key": "B",
          "text": "厂商只能更换外壳，不能修改任何硬件的设计"
        },
        {
          "key": "C",
          "text": "它的 CPU 是 ST 自研，与 ARM 无关"
        },
        {
          "key": "D",
          "text": "ARM 直接生产并销售 STM32 的芯片"
        }
      ],
      "answer": "A",
      "explanation": "**ARM 是 IP 授权公司**，自己基本不造芯片，设计 Cortex-M 内核授权给 ST、NXP、GD 等厂商；厂商在内核基础上添加自己的外设、存储、时钟和封装，形成 STM32、LPC、GD32 等具体产品。\n\n**CMSIS（Cortex Microcontroller Software Interface Standard）**由 ARM 定义，统一了内核寄存器、启动、数据类型等抽象，所以不同厂商的 Cortex-M 代码在内核层能通用，外设层再用各自 HAL/LL。\n\n这解释了为什么同是 Cortex-M3，STM32 和 GD32 内核相似但外设细节有差异。",
      "difficulty": 2,
      "tags": [
        "ARM",
        "Cortex-M",
        "CMSIS",
        "授权"
      ]
    },
    {
      "id": "clk-001",
      "category": "单片机",
      "type": "single",
      "question": "数字 MCU 为什么必须有时钟才能运行程序？",
      "options": [
        {
          "key": "A",
          "text": "时钟负责给芯片提供工作的电源"
        },
        {
          "key": "B",
          "text": "时钟只用来计时，没有它 CPU 照样运行"
        },
        {
          "key": "C",
          "text": "时钟用来把程序下载到 Flash 里"
        },
        {
          "key": "D",
          "text": "触发器靠时钟沿同步更新，提供统一的节拍"
        }
      ],
      "answer": "D",
      "explanation": "**数字电路由大量触发器组成**，它们只在时钟上升沿采样输入、更新输出。时钟把所有动作拍打成离散节拍：第 1 拍取指令、第 2 拍译码、第 3 拍执行写回，靠统一时钟保证前后级不混乱。\n\n**没有时钟会怎样：** 触发器不翻转，流水线不推进，CPU 停在原地，程序无法执行。\n\n**延伸：** 正因为一切动作绑定时钟沿，降低主频能减少单位时间翻转次数从而降低功耗；低功耗模式也常通过停掉部分时钟实现。",
      "difficulty": 1,
      "tags": [
        "时钟",
        "触发器",
        "同步"
      ]
    },
    {
      "id": "clk-002",
      "category": "单片机",
      "type": "single",
      "question": "STM32 的 HSI、HSE、LSI、LSE 四类时钟源，区别正确的是？",
      "options": [
        {
          "key": "A",
          "text": "内部时钟的精度肯定会高于外部的晶振的"
        },
        {
          "key": "B",
          "text": "H/L 表高低速，I/E 表内外时钟源"
        },
        {
          "key": "C",
          "text": "LSE 主要是用来驱动 CPU 的主运算"
        },
        {
          "key": "D",
          "text": "四个都是外部晶振，只是各自的频率不相同"
        }
      ],
      "answer": "B",
      "explanation": "**命名规律：** 首字母 H/L 表示高速/低速，第二字母 I/E 表示内部/外部。\n\n- **HSI**：内部高速 RC（如 8/16 MHz），上电即可用、无需外部元件，但精度一般；\n- **HSE**：外部高速晶振，精度高，主时钟常用；\n- **LSI**：内部低速 RC（约 40 kHz），主要喂独立看门狗；\n- **LSE**：外部 32.768 kHz 晶振，精度高，驱动 RTC 实时时钟。\n\n**为什么 32.768 kHz？** 它是 \\(2^{15}\\)，方便二进制分频精确得到 1 秒。",
      "difficulty": 1,
      "tags": [
        "时钟源",
        "HSI",
        "HSE",
        "晶振"
      ]
    },
    {
      "id": "clk-003",
      "category": "单片机",
      "type": "single",
      "question": "PLL（锁相环）在 STM32 时钟系统里的作用是？",
      "options": [
        {
          "key": "A",
          "text": "把高频时钟降频到零，用来关机"
        },
        {
          "key": "B",
          "text": "给 RTC 提供精确的 1 秒基准"
        },
        {
          "key": "C",
          "text": "作为一个独立的通信外设使用"
        },
        {
          "key": "D",
          "text": "把较低的输入频率倍频成更高的系统时钟"
        }
      ],
      "answer": "D",
      "explanation": "**为什么不直接用高频率晶振？** 晶振频率越高，对工艺、布线、成本和稳定性要求越高，而常用的 8 MHz 晶振便宜、易起振。PLL 通过锁相环把输入频率按倍数放大（如 8 MHz × 9 = 72 MHz），就能用低频晶振得到高主频。\n\n**使用注意：** 配置时要先选 PLL 时钟源和倍频系数，再等待 PLL 锁定（PLLRDY 标志）后才能切换 SYSCLK 到 PLL；切换过程中不能把正在用的时钟源直接关掉。",
      "difficulty": 2,
      "tags": [
        "PLL",
        "倍频",
        "时钟树"
      ]
    },
    {
      "id": "clk-004",
      "category": "单片机",
      "type": "single",
      "question": "STM32「时钟树」用一个时钟源经多级分频分别供给内核和各外设，这样设计的主要目的是？",
      "options": [
        {
          "key": "A",
          "text": "用来增加该芯片的引脚数量的设计方式"
        },
        {
          "key": "B",
          "text": "强制所有模块都跑同一频率，简化设计"
        },
        {
          "key": "C",
          "text": "让不同模块工作在合适频率，兼顾性能与功耗"
        },
        {
          "key": "D",
          "text": "主要负责给各个模块供电，与频率无关"
        }
      ],
      "answer": "C",
      "explanation": "**一个 SYSCLK 经 AHB、APB1、APB2 预分频器**产生 HCLK、PCLK1、PCLK2，再分别送给内核和外设。高速模块用高时钟保证性能，低速模块用低时钟降低功耗和电磁干扰，且 APB1 等总线有最高频率限制，必须分频满足。\n\n**关键工程习惯：** 每个外设有独立的时钟使能位，不用时关闭以省电；这也带来一个常见坑——忘记开外设时钟，外设寄存器读写无效，是新手排查的高频问题。",
      "difficulty": 2,
      "tags": [
        "时钟树",
        "分频",
        "功耗"
      ]
    },
    {
      "id": "clk-005",
      "category": "单片机",
      "type": "single",
      "question": "STM32 上电后，某个外设默认时钟是关闭的。若没在 RCC 里使能它的时钟就直接配置寄存器，会发生？",
      "options": [
        {
          "key": "A",
          "text": "芯片自动检测到错误并触发重新启动"
        },
        {
          "key": "B",
          "text": "写入看似执行但外设不工作，寄存器读不到正确值"
        },
        {
          "key": "C",
          "text": "时钟会被外设自动打开，不需要关心"
        },
        {
          "key": "D",
          "text": "数据会写进 Flash 永久保存"
        }
      ],
      "answer": "B",
      "explanation": "**STM32 为省电，复位后绝大多数外设时钟禁用。** 数字外设的寄存器和状态机靠时钟驱动，没有时钟，写进去的配置不会被采样、工作逻辑不运行，通常表现为外设完全无反应。\n\n**正确顺序：** 先在 RCC（Reset and Clock Control）里使能对应外设（以及 GPIO/复用功能）时钟，等待就绪，再配置它的寄存器。\n\n这是写裸机/LL 驱动的第一步，HAL 的初始化函数内部通常已帮你开时钟，用 HAL 时不明显，自己写寄存器时必须记得。",
      "difficulty": 1,
      "tags": [
        "RCC",
        "外设时钟",
        "使能"
      ]
    },
    {
      "id": "clk-006",
      "category": "单片机",
      "type": "single",
      "question": "关于上电复位和 Boot 启动模式，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "系统存储器里面存放着用户自己编写的主程序"
        },
        {
          "key": "B",
          "text": "Boot 引脚来决定程序的运行最终频率"
        },
        {
          "key": "C",
          "text": "上电后无需复位，就直接从任意的地址执行"
        },
        {
          "key": "D",
          "text": "POR 先复位系统，Boot 引脚决定从哪里启动"
        }
      ],
      "answer": "D",
      "explanation": "**上电时序：** 电源电压上升到阈值后，POR/PDR（上电/掉电复位）把内核和外设复位到已知状态，SP、PC 从向量表初始位置取指。\n\n**Boot 模式由 BOOT0/BOOT1 引脚决定：**\n\n- 主 Flash：正常运行用户程序；\n- 系统存储器：ST 出厂内置的 Bootloader，支持串口/USB 等 ISP 下载；\n- 内置 SRAM：调试等特殊用途。\n\n**注意：** 系统存储器是出厂固化的，用户不能改；正常产品把 Boot 配成从主 Flash 启动。",
      "difficulty": 2,
      "tags": [
        "POR",
        "复位",
        "Boot",
        "启动模式"
      ]
    },
    {
      "id": "nvic-001",
      "category": "单片机",
      "type": "single",
      "question": "相比 CPU 不断轮询外设状态，中断方式的主要优势是？",
      "options": [
        {
          "key": "A",
          "text": "中断能够让 CPU 的主频变高"
        },
        {
          "key": "B",
          "text": "中断只能用于定时器，不能用于串口"
        },
        {
          "key": "C",
          "text": "事件发生时硬件主动通知，实时性好且可休眠"
        },
        {
          "key": "D",
          "text": "轮询完全不消耗 CPU，比中断更高效"
        }
      ],
      "answer": "C",
      "explanation": "**轮询（polling）**让 CPU 反复读状态位，事件没发生也一直占着 CPU，响应还受循环周期影响；**中断（interrupt）**由硬件在事件发生时自动跳转 ISR，平时 CPU 执行主任务或进入低功耗，响应及时、效率高。\n\n**取舍：** 简单、超高速、事件极密集的场景，轮询反而更简单、避免中断开销；大多数异步事件（收串口、按键、定时到）用中断。\n\n实际工程常混合使用，按实时性和成本选择。",
      "difficulty": 1,
      "tags": [
        "中断",
        "轮询",
        "实时性"
      ]
    },
    {
      "id": "nvic-002",
      "category": "单片机",
      "type": "single",
      "question": "中断向量表（vector table）的作用是？",
      "options": [
        {
          "key": "A",
          "text": "用来保存中断处理过程中的临时的变量"
        },
        {
          "key": "B",
          "text": "作为一段用户的数据的缓存来进行使用"
        },
        {
          "key": "C",
          "text": "按中断号存放各 ISR 入口地址，硬件自动跳转"
        },
        {
          "key": "D",
          "text": "主要用来存放所有的中断的优先级数值"
        }
      ],
      "answer": "C",
      "explanation": "**向量表是一张「入口地址表」**，通常位于 Flash 起始地址，第 0、1 项是初始 SP 和复位入口，之后每个异常/中断号对应一个 ISR 地址。中断触发时，硬件根据中断号在表里取地址，自动跳转，无需软件判断是哪个中断。\n\n**VTOR（向量表偏移寄存器）**可以重定位向量表，比如用 Bootloader 跳转到 App 时，要把 VTOR 指向 App 的向量表。\n\n启动文件里那张 `__Vectors` 就是它。",
      "difficulty": 2,
      "tags": [
        "向量表",
        "VTOR",
        "ISR"
      ]
    },
    {
      "id": "nvic-003",
      "category": "单片机",
      "type": "single",
      "question": "NVIC（嵌套向量中断控制器）负责的功能不包括下列哪一项？",
      "options": [
        {
          "key": "A",
          "text": "执行具体的浮点运算任务"
        },
        {
          "key": "B",
          "text": "中断优先级仲裁与嵌套管理"
        },
        {
          "key": "C",
          "text": "中断的使能禁能与挂起清除"
        },
        {
          "key": "D",
          "text": "中断进入时自动保存现场"
        }
      ],
      "answer": "A",
      "explanation": "**NVIC 是 Cortex-M 内核里管中断的模块**，负责中断使能、挂起状态、优先级编码、中断嵌套和自动向量跳转；进入中断时还配合硬件自动把 R0-R3、R12、LR、PC、xPSR 压栈，缩短中断延迟。\n\n**浮点运算由 FPU 或软件库完成**，与 NVIC 无关。\n\n常用 CMSIS 接口如 `NVIC_EnableIRQ`、`NVIC_SetPriority`、`NVIC_ClearPendingIRQ` 操作的就是它。",
      "difficulty": 2,
      "tags": [
        "NVIC",
        "中断管理",
        "嵌套"
      ]
    },
    {
      "id": "nvic-004",
      "category": "单片机",
      "type": "single",
      "question": "抢占优先级和子（响应）优先级的区别，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "高抢占可打断低抢占形成嵌套，子优先级不能打断"
        },
        {
          "key": "B",
          "text": "子优先级高的能够打断抢占优先级低的"
        },
        {
          "key": "C",
          "text": "两者都能够形成嵌套，没有任何的区别"
        },
        {
          "key": "D",
          "text": "因为优先级的数字越大则级别就越高"
        }
      ],
      "answer": "A",
      "explanation": "**抢占优先级决定「能不能打断」。** 只有抢占优先级更高的中断，才能在另一个中断执行时抢占它，形成嵌套。\n\n**子优先级决定「同抢占时谁先」。** 当两个中断抢占级相同、同时挂起，子优先级高（数字小）的先响应；但它不能打断已经在执行的同抢占级中断。\n\n**规则：** 编号数字越小优先级越高；若抢占和子优先级都相同，则按中断号顺序响应。",
      "difficulty": 2,
      "tags": [
        "抢占优先级",
        "子优先级",
        "嵌套"
      ]
    },
    {
      "id": "nvic-005",
      "category": "单片机",
      "type": "single",
      "question": "STM32 中断优先级实际只用每个 8 位字段的高 4 位，「优先级分组」决定的是？",
      "options": [
        {
          "key": "A",
          "text": "主要用来决定向量表所在的物理地址"
        },
        {
          "key": "B",
          "text": "决定有效 bit 如何分配给抢占和子优先级"
        },
        {
          "key": "C",
          "text": "主要用来决定各个外设的时钟频率"
        },
        {
          "key": "D",
          "text": "主要用来决定芯片支持的中断总数量"
        }
      ],
      "answer": "B",
      "explanation": "**Cortex-M 优先级寄存器虽 8 位，STM32 实现高 4 位**，共 16 个优先级等级。分组（如 NVIC_PriorityGroup_2）把这 4 位拆成抢占位数和子优先级位数：分组2 是 2 位抢占（4 级）+ 2 位子（4 级）。\n\n**重要纪律：** 一个工程里通常只在初始化时设置一次分组并保持统一，中途改分组会让优先级含义混乱。\n\n设置具体中断时，抢占和子优先级都要落在分组允许的范围内。",
      "difficulty": 3,
      "tags": [
        "优先级分组",
        "NVIC",
        "4位"
      ]
    },
    {
      "id": "nvic-006",
      "category": "单片机",
      "type": "multiple",
      "question": "关于 Cortex-M 的中断延迟、尾链（tail-chaining）和晚到（late-arriving），下列说法正确的有？",
      "options": [
        {
          "key": "A",
          "text": "中断延迟含自动压栈开销，到 ISR 首条指令"
        },
        {
          "key": "B",
          "text": "尾链省去弹栈再压栈，直接进入下一 ISR"
        },
        {
          "key": "C",
          "text": "这些机制会显著增加中断延迟，应避免"
        },
        {
          "key": "D",
          "text": "晚到复用已压栈，直接服务更高优先级中断"
        }
      ],
      "answer": [
        "A",
        "B",
        "D"
      ],
      "explanation": "**Cortex-M 为低中断延迟做了硬件优化。**\n\n- **中断延迟**：从中断被确认到 ISR 第一条指令，主要是自动压栈（约 12 周期）+ 取向量；\n- **尾链**：当前 ISR 退出时若还有 pending 中断，跳过「弹栈+重新压栈」，直接切到下一个 ISR，连续中断切换只需几周期；\n- **晚到**：压栈尚未完成时来了更高优先级中断，硬件复用已压好的栈，压完直接处理高优先级，不浪费已做工作。\n\n**D 说反了。** 它们正是为了降低、而不是增加延迟，是 Cortex-M 实时性的重要保障。",
      "difficulty": 3,
      "tags": [
        "中断延迟",
        "尾链",
        "晚到"
      ]
    },
    {
      "id": "nvic-007",
      "category": "单片机",
      "type": "single",
      "question": "外设中断处理结束后，若软件没有清除该外设的中断标志，会发生？",
      "options": [
        {
          "key": "A",
          "text": "NVIC 会自动把这个中断永久性地关闭"
        },
        {
          "key": "B",
          "text": "退出 ISR 后立刻又被触发，反复进入同一中断"
        },
        {
          "key": "C",
          "text": "程序会直接触发一次系统的复位的操作"
        },
        {
          "key": "D",
          "text": "标志会在固定的一段的时间之后自动清零"
        }
      ],
      "answer": "B",
      "explanation": "**要分清两层标志。** 外设（如 UART、定时器）有自己的中断标志，NVIC 有 pending 位。读取/写数据可能自动清外设标志，也可能要手动写 0 清；只要外设标志还在，NVIC 的 pending 就会再次拉高，ISR 一退出马上重新进入，表现为卡在中断里。\n\n**正确做法：** 按手册规定的方式清标志（有的写 0、有的读 SR 再读 DR、有的写专门清零位），确保退出前中断条件已解除。\n\nHAL 回调通常在库内已处理标志，自己写寄存器时要特别留意。",
      "difficulty": 2,
      "tags": [
        "中断标志",
        "pending",
        "ISR"
      ]
    },
    {
      "id": "gpio-001",
      "category": "单片机",
      "type": "single",
      "question": "STM32 GPIO 的八种工作模式，下列分类正确的是？",
      "options": [
        {
          "key": "A",
          "text": "只有输入和输出这两种，没有复用功能"
        },
        {
          "key": "B",
          "text": "模拟模式属于数字输出的一种模式"
        },
        {
          "key": "C",
          "text": "4 种输入加 4 种输出类，含复用推挽开漏"
        },
        {
          "key": "D",
          "text": "8 种工作模式全部都是输出的一种模式"
        }
      ],
      "answer": "C",
      "explanation": "**GPIO 模式由 MODER（方向）、OTYPER（推挽/开漏）、PUPDR（上下拉）等寄存器组合决定。**\n\n- 输入：浮空、上拉、下拉、模拟；\n- 输出：推挽、开漏；\n- 复用：推挽、开漏（信号来自外设）。\n\n复位后默认是浮空输入，引脚电平不确定，所以做输入按键时常配上拉/下拉，避免悬空误触发。",
      "difficulty": 1,
      "tags": [
        "GPIO",
        "工作模式",
        "MODER"
      ]
    },
    {
      "id": "gpio-002",
      "category": "单片机",
      "type": "single",
      "question": "推挽输出和开漏输出的区别，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "两者完全相同，只是名字不同而已"
        },
        {
          "key": "B",
          "text": "推挽能主动输出高低电平，开漏靠外部上拉"
        },
        {
          "key": "C",
          "text": "推挽必须外接上拉电阻才能输出"
        },
        {
          "key": "D",
          "text": "开漏能直接输出强高电平，推挽不能"
        }
      ],
      "answer": "B",
      "explanation": "**推挽（push-pull）：** 上管 PMOS 导通输出高、下管 NMOS 导通输出低，两个管子互补，能主动驱动两种电平，速度快、驱动强，普通数字输出用它。\n\n**开漏（open-drain）：** 只有 NMOS，导通时拉低，截止时引脚高阻，输出高电平必须靠内部或外部上拉电阻。\n\n**开漏的价值：** 多设备可挂同一根线「线与」（任一拉低即低），I2C 的 SDA/SCL 就用开漏；也适合电平转换。",
      "difficulty": 2,
      "tags": [
        "推挽",
        "开漏",
        "上拉",
        "I2C"
      ]
    },
    {
      "id": "gpio-003",
      "category": "单片机",
      "type": "single",
      "question": "GPIO 做数字输入时，上拉、下拉和浮空的作用区别是？",
      "options": [
        {
          "key": "A",
          "text": "浮空输入电平最稳定，应该优先使用"
        },
        {
          "key": "B",
          "text": "下拉把引脚接到电源的正极上"
        },
        {
          "key": "C",
          "text": "上拉会让引脚永远为 1，无法改变"
        },
        {
          "key": "D",
          "text": "上拉下拉给确定默认电平，浮空电平不确定"
        }
      ],
      "answer": "D",
      "explanation": "**输入要先保证「没动作时电平确定」。**\n\n- 上拉：电阻接 VDD，默认高，按键按下拉低；\n- 下拉：电阻接 GND，默认低，按键按下拉高；\n- 浮空：没有电阻，引脚悬空时电压随干扰漂移，可能乱跳。\n\n**工程习惯：** 按键常用上拉（或下拉）+ 软件消抖；外部电路已经明确驱动电平时，才用浮空。",
      "difficulty": 1,
      "tags": [
        "上拉",
        "下拉",
        "浮空",
        "输入"
      ]
    },
    {
      "id": "gpio-004",
      "category": "单片机",
      "type": "single",
      "question": "GPIO 配置为模拟模式（analog）时，内部发生了什么，主要用于？",
      "options": [
        {
          "key": "A",
          "text": "断开数字触发器，脚直连 ADC 采模拟电压"
        },
        {
          "key": "B",
          "text": "使得这个引脚输出模拟的音频的信号"
        },
        {
          "key": "C",
          "text": "把这个引脚变成为另外的一个串口的"
        },
        {
          "key": "D",
          "text": "增强数字的驱动能力，使得输出更快的"
        }
      ],
      "answer": "A",
      "explanation": "**ADC 需要的是连续电压而不是 0/1。** 模拟模式下，数字输入触发器被禁用、上下拉关闭，避免数字部分引入额外电流和干扰，引脚直连 ADC 多路开关，把外部电压送进 ADC 转换。\n\n**注意：** 不用的引脚配成模拟模式还能降低功耗，是低功耗设计的常用手段。",
      "difficulty": 2,
      "tags": [
        "模拟输入",
        "ADC",
        "GPIO"
      ]
    },
    {
      "id": "gpio-005",
      "category": "单片机",
      "type": "single",
      "question": "GPIO 的 BSRR 寄存器允许对 ODR 做「按位写」，相比直接读改写 ODR，它的好处是？",
      "options": [
        {
          "key": "A",
          "text": "一次设置全部 16 个端口为随机值"
        },
        {
          "key": "B",
          "text": "主要用来读取 ADC 的转换结果"
        },
        {
          "key": "C",
          "text": "因为会让引脚的翻转速度变慢"
        },
        {
          "key": "D",
          "text": "一次写入原子地置位复位，不怕中断打断"
        }
      ],
      "answer": "D",
      "explanation": "**普通改 ODR 是读—改—写**，若在读取和写回之间被中断、ISR 也改同一端口，主程序写回会覆盖 ISR 的改动。\n\n**BSRR 是原子按位写：** 低 16 位写 1 置位、高 16 位写 1 复位，一次写入完成，硬件保证不可中断，且只影响指定 bit，其余位不动。\n\nHAL 里 `HAL_GPIO_WritePin` 底层就是 BSRR，适合中断共享端口的场景。",
      "difficulty": 2,
      "tags": [
        "BSRR",
        "原子写",
        "GPIO"
      ]
    },
    {
      "id": "uart-001",
      "category": "单片机",
      "type": "single",
      "question": "UART 异步通信一帧数据通常由哪些部分组成？",
      "options": [
        {
          "key": "A",
          "text": "起始位加数据位加校验位加停止位，无时钟"
        },
        {
          "key": "B",
          "text": "是因为起始位固定为高电平的"
        },
        {
          "key": "C",
          "text": "是由时钟线和数据线共同来组成的"
        },
        {
          "key": "D",
          "text": "只有数据位，没有起始位以及停止位的"
        }
      ],
      "answer": "A",
      "explanation": "**异步意味着没有共享时钟。** 总线空闲为高，发送方拉低一个位时间作为起始位，接收方检测到下降沿启动接收，再按双方约定的波特率逐位采样；随后是数据位（低位先发）、可选奇偶校验、停止位（拉高）。\n\n**「8N1」**就是最常见配置：8 数据位、无校验、1 停止位。波特率不一致会采样错位，是通信失败的首要原因。",
      "difficulty": 1,
      "tags": [
        "UART",
        "帧格式",
        "8N1",
        "波特率"
      ]
    },
    {
      "id": "uart-002",
      "category": "单片机",
      "type": "single",
      "question": "波特率 115200 的含义，以及 BRR 寄存器的作用，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "BRR 是主要用来存储接收到的数据的"
        },
        {
          "key": "B",
          "text": "每秒 115200 字节，BRR 控制引脚数量"
        },
        {
          "key": "C",
          "text": "每秒 115200 bit，BRR 分频产时序"
        },
        {
          "key": "D",
          "text": "波特率由外接的电阻决定，与寄存器没有任何关系的"
        }
      ],
      "answer": "C",
      "explanation": "**波特率单位是 bit/s。** 115200 表示每秒 115200 位，扣除起始/停止位后实际字节吞吐更低。\n\n**BRR（Baud Rate Register）**写入由总线时钟和目标波特率算出的分频值（含整数和小数部分），内部据此产生位采样时钟。所以计算波特率前必须确认 UART 挂在 APB1 还是 APB2、当前 PCLK 是多少。\n\n两端波特率要一致，误差过大（一般控制在几个百分点内）会采样错位。",
      "difficulty": 2,
      "tags": [
        "波特率",
        "BRR",
        "分频"
      ]
    },
    {
      "id": "uart-003",
      "category": "单片机",
      "type": "single",
      "question": "用寄存器方式发送一个字节，正确的等待与写入流程是？",
      "options": [
        {
          "key": "A",
          "text": "等待 RXNE 置位后再去写 DR"
        },
        {
          "key": "B",
          "text": "等待 TXE 置位，写 DR，再等 TC 置位"
        },
        {
          "key": "C",
          "text": "直接写 DR，不需要等待任何的标志"
        },
        {
          "key": "D",
          "text": "先等待 TC 置位，然后读取 DR"
        }
      ],
      "answer": "B",
      "explanation": "**发送是双缓冲。** 你把字节写进 DR（数据寄存器），硬件把它转到移位寄存器逐位发出。TXE 表示 DR 已空、可以写下一个字节；连续发送时查 TXE 就能不断喂数据。\n\n**TC 表示移位寄存器也发完了。** 最后一个字节写完 DR 后，线上还在发，要等 TC 才真正结束；比如 RS485 要等 TC 再关方向，否则会截断最后一位。",
      "difficulty": 2,
      "tags": [
        "TXE",
        "TC",
        "DR",
        "发送流程"
      ]
    },
    {
      "id": "uart-004",
      "category": "单片机",
      "type": "single",
      "question": "接收一个字节时，RXNE 标志和 DR 的配合关系是？",
      "options": [
        {
          "key": "A",
          "text": "收完放 DR 置 RXNE，读 DR 后自动清零"
        },
        {
          "key": "B",
          "text": "读 DR 会使得 RXNE 标志置位的"
        },
        {
          "key": "C",
          "text": "RXNE 表示 DR 为空，没有任何数据"
        },
        {
          "key": "D",
          "text": "接收的数据是存放在 BSRR 里面的"
        }
      ],
      "answer": "A",
      "explanation": "**RXNE（Read data register Not Empty）= 接收数据寄存器非空。** 一帧收完，硬件把移位寄存器的数据搬到 DR，置 RXNE，通知软件来取。读 DR 会自动清 RXNE，准备下一次接收。\n\n**中断方式：** 使能 RXNEIE 后，每收到一个字节进一次中断，在 ISR 读 DR 并清标志；若用环形缓冲，可在中断里把数据存起来，主循环再解析。",
      "difficulty": 2,
      "tags": [
        "RXNE",
        "DR",
        "接收",
        "中断"
      ]
    },
    {
      "id": "uart-005",
      "category": "单片机",
      "type": "single",
      "question": "TXE 和 TC 都和发送有关，二者最关键的区别是？",
      "options": [
        {
          "key": "A",
          "text": "TXE 表发完，TC 表 DR 空"
        },
        {
          "key": "B",
          "text": "TXE 表 DR 空，TC 表发完"
        },
        {
          "key": "C",
          "text": "TC 只在接收时才会被置位"
        },
        {
          "key": "D",
          "text": "这两个完全相同，可以互换使用"
        }
      ],
      "answer": "B",
      "explanation": "**发送路径分两级。** 写 DR 后数据先等移位寄存器，TXE 在 DR 内容被转走时就置位，此时线上可能还在发这一位，但你已经可以写下一个字节，连续发送靠它保持吞吐。\n\n**TC 要等移位寄存器也空、最后一位真正发完才置位。** 所以：\n\n- 连续发多个字节：循环查 TXE 喂数据；\n- 最后一个字节、或要切 RS485 方向/进入休眠：等 TC，避免截断。",
      "difficulty": 2,
      "tags": [
        "TXE",
        "TC",
        "发送"
      ]
    },
    {
      "id": "uart-006",
      "category": "单片机",
      "type": "single",
      "question": "ORE（Overrun Error，溢出/过载错误）是怎么产生的，正确的处理方式是？",
      "options": [
        {
          "key": "A",
          "text": "新数据覆盖未读，读 SR 再读 DR"
        },
        {
          "key": "B",
          "text": "会使得芯片自动降低工作频率"
        },
        {
          "key": "C",
          "text": "发送太快时置位，写 DR 即可清除"
        },
        {
          "key": "D",
          "text": "这是一个正常标志，无需处理"
        }
      ],
      "answer": "A",
      "explanation": "**接收是双缓冲，软件必须及时取走。** 若 RXNE 还是 1（DR 里上一字节没读），又来了一帧，硬件没地方放，就置 ORE，新数据可能丢失，说明你的处理速度跟不上或中断被长时间屏蔽。\n\n**清除方式（F1 等）：** 先读 USART_SR，再读 USART_DR，序列完成后 ORE 清零；新系列可能有专门 ORE 清零位。\n\n**根因预防：** 缩短中断屏蔽时间、用环形缓冲或 DMA 接收，避免高负载下丢字节。",
      "difficulty": 3,
      "tags": [
        "ORE",
        "溢出错误",
        "接收",
        "丢字节"
      ]
    },
    {
      "id": "uart-007",
      "category": "单片机",
      "type": "single",
      "question": "用寄存器/LL 从零写一个串口收发驱动，正确的配置顺序是？",
      "options": [
        {
          "key": "A",
          "text": "只写 BRR 即可，其余不用配"
        },
        {
          "key": "B",
          "text": "顺序无所谓，随便写都能正常工作"
        },
        {
          "key": "C",
          "text": "开时钟配 GPIO，写 BRR 再使能"
        },
        {
          "key": "D",
          "text": "先使能 UART，再补时钟，最后接引脚"
        }
      ],
      "answer": "C",
      "explanation": "**驱动配置遵循「先供能、再引脚、再参数、最后启动」。**\n\n1. RCC 使能 UART 和对应 GPIO 时钟（没时钟后面全无效）；\n2. GPIO 设为复用推挽/开漏，必要时映射 AF；\n3. 依据所在 APB 的 PCLK 算波特率写 BRR；\n4. CR1 设数据位/校验/收发使能，CR2 设停止位，CR3 设流控等；\n5. 使能 UART；\n6. 需要中断就配 NVIC 并使能 RXNE/TXE，需要高效收发就接 DMA。\n\n这套顺序是工作中写任何 UART 驱动的通用骨架，HAL 初始化函数内部也是这个流程。",
      "difficulty": 3,
      "tags": [
        "驱动编写",
        "UART",
        "配置流程",
        "初始化"
      ]
    },
    {
      "id": "uart-008",
      "category": "单片机",
      "type": "multiple",
      "question": "UART、SPI、I2C 三种常见总线横向对比，下列说法正确的有？",
      "options": [
        {
          "key": "A",
          "text": "I2C 同步两线半双工，靠地址寻址"
        },
        {
          "key": "B",
          "text": "三者都需要片选和地址，机制相同"
        },
        {
          "key": "C",
          "text": "SPI 同步四线全双工，用 CS 选从机"
        },
        {
          "key": "D",
          "text": "UART 异步两线全双工，靠波特率约定"
        }
      ],
      "answer": [
        "A",
        "C",
        "D"
      ],
      "explanation": "**按「同步/异步、线数、双工、寻址」记忆。**\n\n| 总线 | 时钟 | 线 | 双工 | 选设备 |\n|---|---|---|---|---|\n| UART | 异步无 SCLK | TX/RX | 全双工 | 点对点 |\n| SPI | 同步有 SCLK | 4 线 | 全双工 | CS 片选 |\n| I2C | 同步有 SCL | 2 线 | 半双工 | 设备地址 |\n\n**选型直觉：** 简单点对点、调试日志用 UART；高速、近距离用 SPI；多设备、引脚紧张用 I2C。D 与事实相反。",
      "difficulty": 2,
      "tags": [
        "UART",
        "SPI",
        "I2C",
        "协议对比"
      ]
    },
    {
      "id": "dma-001",
      "category": "单片机",
      "type": "single",
      "question": "DMA（直接存储器访问）的核心工作原理和价值是？",
      "options": [
        {
          "key": "A",
          "text": "DMA 直接搬数据，可与主程序并行"
        },
        {
          "key": "B",
          "text": "DMA 把数据交给 CPU 逐字节处理"
        },
        {
          "key": "C",
          "text": "DMA 只能读 Flash，不能接外设"
        },
        {
          "key": "D",
          "text": "DMA 是一种高速的通信协议"
        }
      ],
      "answer": "A",
      "explanation": "**没有 DMA 时**，每次收发都要 CPU 介入（中断里读/写 DR），大数据量下 CPU 被搬运占满。DMA 控制器一旦配置好源、目的、长度和触发源，就由硬件在每次外设请求时自动搬一个数据，CPU 只在整段完成时收到中断。\n\n**价值：** 高速 ADC 采样、串口/ SPI 大数据、内存搬运等场景，CPU 可同时运算，吞吐和实时性显著提升。",
      "difficulty": 2,
      "tags": [
        "DMA",
        "数据搬运",
        "CPU卸载"
      ]
    },
    {
      "id": "dma-002",
      "category": "单片机",
      "type": "single",
      "question": "配置一条 DMA 通道，必须明确的核心要素不包括？",
      "options": [
        {
          "key": "A",
          "text": "地址自增触发源和优先级"
        },
        {
          "key": "B",
          "text": "源地址目标地址和传输数据量"
        },
        {
          "key": "C",
          "text": "传输方向和数据宽度"
        },
        {
          "key": "D",
          "text": "数据的奇偶校验方式"
        }
      ],
      "answer": "D",
      "explanation": "**DMA 通道描述的是「从哪、到哪、搬多少、怎么搬」。**\n\n- 外设地址（如 UART DR）通常固定不自增，内存地址自增；\n- 数据宽度要和外设/缓冲匹配；\n- 触发源决定由哪个外设请求驱动（UART RX、ADC 等），通道优先级处理多通道竞争；\n- 传输长度递减，到 0 产生完成中断。\n\n奇偶校验是 UART 协议层的概念，不属于 DMA 配置。",
      "difficulty": 2,
      "tags": [
        "DMA配置",
        "通道",
        "触发源"
      ]
    },
    {
      "id": "dma-003",
      "category": "单片机",
      "type": "single",
      "question": "工程上用「DMA + 串口 IDLE 空闲中断」接收不定长数据，相比纯字节中断，主要好处是？",
      "options": [
        {
          "key": "A",
          "text": "它能自动解析协议并生成回复"
        },
        {
          "key": "B",
          "text": "它完全地不需要任何的中断"
        },
        {
          "key": "C",
          "text": "DMA 搬字节，IDLE 检帧结束"
        },
        {
          "key": "D",
          "text": "它能使得波特率自动适配"
        }
      ],
      "answer": "C",
      "explanation": "**痛点：不定长数据不知道一帧何时结束。** 纯字节中断每个字节进一次 ISR，负载高时容易 ORE。DMA 在后台连续写入环形/线性缓冲，不打扰 CPU；总线空闲一个帧周期触发 IDLE 中断，此时用「配置长度 − DMA 剩余计数」算出本次实际收到的字节数，再整体解析、重置 DMA。\n\n发送也可用 DMA，写完一整串只在完成时中断，配合 TC 管理方向，是工作中串口驱动的主流方案。",
      "difficulty": 3,
      "tags": [
        "DMA",
        "IDLE",
        "不定长接收",
        "串口驱动"
      ]
    },
    {
      "id": "dma-004",
      "category": "单片机",
      "type": "single",
      "question": "DMA 和 CPU 共用系统总线，传输时可能出现「总线竞争」，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "竞争时 CPU 一定优先，DMA 暂停"
        },
        {
          "key": "B",
          "text": "DMA 占总线 CPU 等，仲裁定先后"
        },
        {
          "key": "C",
          "text": "DMA 拥有独立的总线，不会冲突"
        },
        {
          "key": "D",
          "text": "总线竞争会直接地损坏到数据"
        }
      ],
      "answer": "B",
      "explanation": "**DMA 控制器和 CPU 都挂在同一总网上。** 当 DMA 响应外设请求访问内存/外设时，若 CPU 同时要取指或访存，总线仲裁器按通道优先级和循环规则分配，CPU 可能插入几个等待周期，表现为主频有效吞吐略降。\n\n**工程权衡：** 合理设置 DMA 通道优先级、避免长时间连续占总线，关键实时任务要评估最坏情况；正常设计下竞争只是短暂等待，不会损坏数据。",
      "difficulty": 3,
      "tags": [
        "DMA",
        "总线竞争",
        "仲裁",
        "带宽"
      ]
    },
    {
      "id": "timer-001",
      "category": "单片机",
      "type": "single",
      "question": "通用定时器产生固定周期更新事件，预分频器 PSC 和自动重装载 ARR 各自的作用是？",
      "options": [
        {
          "key": "A",
          "text": "PSC 分频计数时钟，ARR 设上限"
        },
        {
          "key": "B",
          "text": "两者都只是标志位，不影响周期"
        },
        {
          "key": "C",
          "text": "PSC 用来直接输出 PWM 电平"
        },
        {
          "key": "D",
          "text": "ARR 负责分频，PSC 设定上限"
        }
      ],
      "answer": "A",
      "explanation": "**周期由两级决定。** 总线时钟经 PSC（+1）分频得到计数器每跳一次的频率，计数器从 0 数到 ARR（+1）就溢出，触发更新事件（UEV）并重装，所以中断周期 ≈ `(PSC+1)*(ARR+1)/PCLK`。\n\n**PWM 再靠比较寄存器 CCR：** 计数值与 CCR 比较决定输出翻转，改 CCR 就改占空比；输入捕获则是在外部边沿锁存计数值。理解 PSC/ARR 是定时和 PWM 的基础。",
      "difficulty": 2,
      "tags": [
        "定时器",
        "PSC",
        "ARR",
        "PWM"
      ]
    },
    {
      "id": "misc-001",
      "category": "单片机",
      "type": "single",
      "question": "独立看门狗 IWDG 和低功耗模式，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "IWDG 用主时钟，休眠即停"
        },
        {
          "key": "B",
          "text": "低功耗会让 CPU 全速运行"
        },
        {
          "key": "C",
          "text": "IWDG 用 LSI 喂狗，关时钟省电"
        },
        {
          "key": "D",
          "text": "看门狗能够修复错误，无需喂狗"
        }
      ],
      "answer": "C",
      "explanation": "**看门狗防止程序跑飞/死锁。** IWDG 时钟来自独立 LSI，即使主时钟出问题仍在跑；正常程序必须在超时前重装载（喂狗），一旦卡死喂不了，硬件自动复位系统。\n\n**低功耗模式**（Sleep/Stop/Standby）逐级关闭 CPU 时钟、外设和调压器，靠中断/唤醒事件恢复，用停掉时钟换取低功耗，适合电池设备。\n\n注意我误加了一个空字段，合并前会清理。",
      "difficulty": 2,
      "tags": [
        "看门狗",
        "IWDG",
        "低功耗",
        "喂狗"
      ]
    },
    {
      "id": "bd-001",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "电源",
        "电压转换"
      ],
      "question": "一块设备只有电池提供的 5V，但板上 STM32 内核要 1.2V、I/O 要 3.3V、ADC 模拟部分还要一个干净的 3.3V。板上电源芯片要解决的核心问题是？",
      "options": [
        {
          "key": "A",
          "text": "只在电池电量不足时升压补能，平时让 5V 直接接到所有芯片的电源引脚"
        },
        {
          "key": "B",
          "text": "把同一个 5V 变成多个不同且稳定的电压，分别满足数字与模拟部分的需求"
        },
        {
          "key": "C",
          "text": "把电池输出的交流电直接分配给各芯片，由芯片内部自行整流成所需的直流"
        },
        {
          "key": "D",
          "text": "通过提高电池的额定容量，让同一块电池能同时驱动更多数量的芯片和外设"
        }
      ],
      "answer": "B",
      "explanation": "**为什么需要**：电池通常只给一个电压，但板上不同芯片、甚至同一芯片的内核与 I/O 要的电压都不一样。\n\n**怎么做到**：靠电源转换（稳压）把一个电压变成多个稳定电压。\n\n**类比**：一根自来水管接多个减压阀，每个阀调到不同压力。\n\n**对应 STM32**：外部 5V 先降到 3.3V 给 VDD，内核再由内部稳压器压到约 1.2V，VDDA 单独给 ADC 用。\n\n**易错点**：电池是直流不是交流，B 说反了；容量（D）决定续航，不决定电压。"
    },
    {
      "id": "bd-002",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "LDO",
        "概念"
      ],
      "question": "LDO 是低功耗板上最常见的稳压器，把名字 Low Dropout Regulator 拆开理解，其中“Dropout（压差）”指的是？",
      "options": [
        {
          "key": "A",
          "text": "输出端与地之间的电压，决定了 LDO 能给负载提供多大的工作电流"
        },
        {
          "key": "B",
          "text": "维持稳压所允许的最小“输入-输出”电压差，低于它 LDO 就无法正常稳压"
        },
        {
          "key": "C",
          "text": "LDO 从关断到稳定输出所需的启动时间，压差越小则上电速度就越慢"
        },
        {
          "key": "D",
          "text": "输入电压超过额定值后器件被击穿的电压，是 LDO 的绝对最大额定值"
        }
      ],
      "answer": "B",
      "explanation": "**拆名字**：Regulator 是输出稳定电压，Linear 指串联在回路里像可变电阻，Low Dropout 指维持稳压所需的最小输入-输出压差很小。\n\n**为什么重要**：压差小意味着输入只比输出高一点点也能稳压，比如 3.6V 锂电池也能稳出 3.3V。\n\n**类比**：老式稳压器像要踩很深的刹车才管用，LDO 轻轻一点就够。\n\n**对应 STM32**：选 LDO 时要看 dropout 是否满足最低输入电压下仍能输出 3.3V。\n\n**易错点**：B 把压差当成输出电压，C 当成时间，D 当成击穿电压，都不对。"
    },
    {
      "id": "bd-003",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "LDO",
        "内部结构"
      ],
      "question": "LDO 内部由基准电压源、反馈分压电阻、误差放大器和串联调整管四部分组成。其中“基准电压源（Reference）”的作用是？",
      "options": [
        {
          "key": "A",
          "text": "对输出电压按比例分压，取出一个样本电压送到误差放大器去做比较"
        },
        {
          "key": "B",
          "text": "产生一个不随温度和输入波动的极稳定标准电压，作为比较用的尺子"
        },
        {
          "key": "C",
          "text": "直接驱动负载输出大电流，是 LDO 中唯一串联在主回路里的功率器件"
        },
        {
          "key": "D",
          "text": "把样本电压与基准比较后放大，输出信号去控制串联在回路的调整管"
        }
      ],
      "answer": "B",
      "explanation": "**四大部件分工**：基准源提供极稳定的“尺子”；R1/R2 分压取出输出样本；误差放大器比较样本与基准；调整管根据放大结果改变导通程度。\n\n**为什么基准要稳**：如果尺子本身会漂，输出就跟着漂。\n\n**类比**：基准像恒温的标准砝码，其他部件都拿它做参照。\n\n**对应 STM32**：芯片内部也有基准源，ADC 测量时可选用内部 VREF 做参考。\n\n**易错点**：B 是调整管、C 是分压电阻、D 是误差放大器的职责，别混。"
    },
    {
      "id": "bd-004",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "LDO",
        "负反馈"
      ],
      "question": "LDO 靠一个负反馈闭环自动稳压。若因负载突变导致输出 Vout 意外升高，闭环的纠正过程是？",
      "options": [
        {
          "key": "A",
          "text": "样本升高超过基准，误差放大器调整使调整管等效电阻减小、压降减小，抬升 Vout"
        },
        {
          "key": "B",
          "text": "样本降低低于基准，误差放大器调整使调整管等效电阻增大、压降增大，拉回 Vout"
        },
        {
          "key": "C",
          "text": "样本降低低于基准，误差放大器调整使调整管等效电阻减小、压降减小，抬升 Vout"
        },
        {
          "key": "D",
          "text": "样本升高超过基准，误差放大器调整使调整管等效电阻增大、压降增大，拉回 Vout"
        }
      ],
      "answer": "D",
      "explanation": "**机制**：Vout↑ → 分压样本↑ → 样本高于基准 → 误差放大器让调整管等效电阻↑ → 管压降↑ → Vout↓。\n\n**为什么是负反馈**：输出往哪偏，闭环就往反方向拽，最终被锁在设定值。\n\n**类比**：自动恒温箱，温度高了就加大制冷，而不是继续加热。\n\n**对应 STM32**：理解了负反馈，后面看运放、开关电源的稳压环路是同一套思想。\n\n**易错点**：Vout 升高时样本是升高而非降低，调整管要多扛压降，方向别搞反。"
    },
    {
      "id": "bd-005",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "LDO",
        "效率"
      ],
      "question": "LDO 的调整管串联在主回路里，输入电流几乎等于输出电流。其效率近似等于（忽略很小的静态电流）？",
      "options": [
        {
          "key": "A",
          "text": "(Vin-Vout) / Vin，压差越大效率越高，发热反而越小"
        },
        {
          "key": "B",
          "text": "Vout / Vin，因此输入输出压差越大，LDO 的效率越低"
        },
        {
          "key": "C",
          "text": "Vin / Vout，因此输入输出压差越大，LDO 的效率越高"
        },
        {
          "key": "D",
          "text": "Vout × Vin，效率与压差无关，只取决于负载电流大小"
        }
      ],
      "answer": "B",
      "explanation": "**公式**：效率 η ≈ Vout / Vin。因为输入电流≈输出电流，多余的电压被调整管“扛”掉了。\n\n**数字例子**：5V 转 3.3V，效率只有 3.3/5 ≈ 66%，三分之一的能量白白浪费。\n\n**类比**：用刹车把多余的车速全部磨成热量。\n\n**对应 STM32**：大电流、大压差场景用 LDO 会很烫，所以板子常用开关电源先降压。\n\n**易错点**：压差越大效率越低、发热越大，B、C 方向反了。"
    },
    {
      "id": "bd-006",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "LDO",
        "热耗"
      ],
      "question": "某 LDO 把 5V 稳成 3.3V、输出电流 1A。调整管上的发热功率 P热 约为多少？",
      "options": [
        {
          "key": "A",
          "text": "5.0W，等于输入电压乘电流，是 LDO 消耗的总功率"
        },
        {
          "key": "B",
          "text": "0.17W，压差很小，LDO 几乎不发热可免加散热片"
        },
        {
          "key": "C",
          "text": "1.7W，等于 (5-3.3)×1，这部分能量全部变成热量"
        },
        {
          "key": "D",
          "text": "3.3W，等于输出电压乘电流，是送给负载的有用功率"
        }
      ],
      "answer": "C",
      "explanation": "**公式**：P热 = (Vin - Vout) × Iout = (5 - 3.3) × 1 = 1.7W。\n\n**为什么烫**：这 1.7W 全部变成热，压差越大、电流越大越烫。\n\n**类比**：相当于一个 1.7W 的小电炉持续烤着芯片。\n\n**对应 STM32**：实际板上 3.3V 主电流若较大，多改用 DC-DC 而非 LDO，就是为了避开这个发热。\n\n**易错点**：B 是有用功率、C 是输入总功率，别和发热功率混；D 小数点错了。"
    },
    {
      "id": "bd-007",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "LDO",
        "适用场景"
      ],
      "question": "下列关于 LDO 优缺点与适用场景的描述，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "效率高、大压差大电流下也不发热，适合大功率主供电回路"
        },
        {
          "key": "B",
          "text": "无开关动作、纹波噪声低，适合小电流、对噪声敏感的模拟和射频电路"
        },
        {
          "key": "C",
          "text": "需要外接大功率电感才能工作，电路体积大、成本高、纹波大"
        },
        {
          "key": "D",
          "text": "既能降压也能升压，靠改变占空比可输出比输入更高的电压"
        }
      ],
      "answer": "B",
      "explanation": "**优点**：无开关纹波、噪声低、响应快、电路简单、不需电感、成本低。\n\n**缺点**：效率低、压差大时发热严重、只能降压、大电流不适用。\n\n**一句话记忆**：小压差、小电流、对噪声敏感的地方用 LDO。\n\n**对应 STM32**：给 ADC 参考电压、锁相环、射频模块供电常用 LDO；常考“LDO 内部不含电感”。\n\n**易错点**：B、D 是开关电源的特征，C 把电感需求安到 LDO 上。"
    },
    {
      "id": "bd-008",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "LDO",
        "ESR"
      ],
      "question": "有资料说“LDO 输出电容的 ESR（等效串联电阻）越低越好”。结合 LDO 控制环路，正确的工程认识是？",
      "options": [
        {
          "key": "A",
          "text": "ESR 有一个稳定工作区间，过低（如某些陶瓷电容）反而可能让环路振荡"
        },
        {
          "key": "B",
          "text": "ESR 必须为零才稳定，应一律选用 ESR 最低的陶瓷电容做输出"
        },
        {
          "key": "C",
          "text": "ESR 越高环路越稳定，输出电容应选 ESR 最大的电解电容"
        },
        {
          "key": "D",
          "text": "ESR 只影响电容容量，与 LDO 的反馈环路稳定性没有任何关系"
        }
      ],
      "answer": "A",
      "explanation": "**纠偏**：LDO 控制环路对输出电容 ESR 有一个稳定区间，ESR 过低可能引入额外零点、让环路不稳定甚至振荡。\n\n**为什么不能绝对化**：任何“越低越好/越高越好”的说法都要警惕，工程上是区间问题。\n\n**类比**：汽车减震太硬或太软都不舒服，要匹配。\n\n**对应 STM32**：选 LDO 输出电容时要看数据手册推荐的 ESR 范围和电容类型。\n\n**易错点**：B、C 走极端，D 否认 ESR 与环路有关，都不对。"
    },
    {
      "id": "bd-009",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "开关电源",
        "概念"
      ],
      "question": "开关电源（DC-DC）与 LDO 的稳压思路根本不同，它的基本思想是？",
      "options": [
        {
          "key": "A",
          "text": "用运放对输入做线性放大，靠负反馈输出一个稳定的直流"
        },
        {
          "key": "B",
          "text": "用串联可变电阻把多余电压直接扛掉，多余能量全部变成热"
        },
        {
          "key": "C",
          "text": "用电容把输入电压倍压后再稳压，不需要任何磁性元件参与"
        },
        {
          "key": "D",
          "text": "用功率开关高速通断配合电感储能，一小份一小份地把能量搬到输出"
        }
      ],
      "answer": "D",
      "explanation": "**机制**：开关管以很高频率在“完全导通/完全关断”间切换，配合电感（储能）和电容，把能量一份份搬到输出；改变一个周期内导通时间占比（占空比）就控制了输出电压。\n\n**为什么效率高**：完全导通时内阻小、压降小，完全关断时电流为零，两种状态都不怎么耗能。\n\n**类比**：LDO 像用刹车耗能，开关电源像用勺子把水快速舀到另一个碗，几乎不洒。\n\n**对应 STM32**：板上大电流 3.3V 多由 Buck 电路提供，效率常达 90% 以上。\n\n**易错点**：B 是 LDO 思路；C、D 都不是开关电源原理。"
    },
    {
      "id": "bd-010",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "开关电源",
        "占空比"
      ],
      "question": "开关电源用占空比 D 控制输出。占空比 D 的定义是？",
      "options": [
        {
          "key": "A",
          "text": "开关关断时间 Toff 占整个开关周期 T 的比例，取值大于 1"
        },
        {
          "key": "B",
          "text": "开关频率与输入电压的比值，单位是赫兹，决定了开关管的开关损耗"
        },
        {
          "key": "C",
          "text": "开关导通时间 Ton 占整个开关周期 T 的比例，取值在 0~1 之间"
        },
        {
          "key": "D",
          "text": "输出电压与输入电压的差值，单位是伏特，决定了输出端的纹波大小"
        }
      ],
      "answer": "C",
      "explanation": "**定义**：D = Ton / T，即一个周期里开关导通的时间占比，范围 0~1。\n\n**为什么能调压**：调节 D 就改变了每个周期搬运的能量，从而改变输出电压。\n\n**类比**：像快速开关水龙头，每一下开多久决定了接满水的速度。\n\n**对应 STM32**：Buck 里 D<1 输出比输入低；Boost 里靠 D 把输出抬到比输入高。\n\n**易错点**：B 用关断时间且说能大于 1，C、D 把占空比当成频率或电压。"
    },
    {
      "id": "bd-011",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "开关电源",
        "Buck"
      ],
      "question": "Buck（降压型）开关电源工作在电流连续模式（CCM）时，输入输出电压关系是？",
      "options": [
        {
          "key": "A",
          "text": "Vout = -D/(1-D) × Vin，输出与输入极性相反"
        },
        {
          "key": "B",
          "text": "Vout = D × Vin，D<1，所以输出电压一定比输入电压低"
        },
        {
          "key": "C",
          "text": "Vout = Vin / (1-D)，所以输出电压一定比输入电压高"
        },
        {
          "key": "D",
          "text": "Vout = Vin / D，D 越小则输出的电压反而会变得越高"
        }
      ],
      "answer": "B",
      "explanation": "**公式**：Buck 降压，Vout = D × Vin，因为 D<1，Vout 一定小于 Vin。\n\n**记忆法**：Buck 里 D 小于 1，所以输出比输入小。\n\n**类比**：每个周期只放一部分能量过去，自然“降压”。\n\n**对应 STM32**：5V 转 3.3V 的 Buck，D≈0.66，效率远高于同条件 LDO。\n\n**易错点**：B 是 Boost 公式，C 是 Buck-Boost 公式，D 公式本身写错。"
    },
    {
      "id": "bd-012",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "开关电源",
        "Boost"
      ],
      "question": "Boost（升压型）开关电源在电流连续模式下，输入输出电压关系是？",
      "options": [
        {
          "key": "A",
          "text": "Vout = Vin / (1-D)，分母小于 1，所以输出电压比输入高"
        },
        {
          "key": "B",
          "text": "Vout = D × Vin，因为 D<1，所以输出电压比输入低"
        },
        {
          "key": "C",
          "text": "Vout = -D/(1-D) × Vin，输出与输入极性相反"
        },
        {
          "key": "D",
          "text": "Vout = Vin × (1-D)，D 越大则输出的电压就越低"
        }
      ],
      "answer": "A",
      "explanation": "**公式**：Boost 升压，Vout = Vin / (1-D)。因为 0<D<1，分母小于 1，结果被放大。\n\n**机制**：电感在开关导通时储能，关断时与输入叠加向输出供电，把电压抬上去。\n\n**类比**：像把能量先攒着再一次性释放，电压被“顶”高。\n\n**对应 STM32**：单节锂电池驱动需要更高电压的 LED 串或 LCD 偏压时用 Boost。\n\n**易错点**：B 是 Buck 公式，C 是 Buck-Boost，D 公式方向反了。"
    },
    {
      "id": "bd-013",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "开关电源",
        "Buck-Boost"
      ],
      "question": "Buck-Boost（升降压型）拓扑在电流连续模式下，最常被考的特征是？",
      "options": [
        {
          "key": "A",
          "text": "Vout = Vin/(1-D)，只能升压，输出与输入同极性"
        },
        {
          "key": "B",
          "text": "Vout = Vin，占空比并不影响输出，只起到电气隔离的作用"
        },
        {
          "key": "C",
          "text": "Vout = -D/(1-D) × Vin，输出极性与输入相反（负压）"
        },
        {
          "key": "D",
          "text": "Vout = D × Vin，它只能降压，输出电压与输入是同极性"
        }
      ],
      "answer": "C",
      "explanation": "**公式**：Vout = -D/(1-D) × Vin，前面的负号意味着输出极性与输入相反，D<0.5 时降压、D>0.5 时升压。\n\n**最常考点**：负号——它能产生负压。\n\n**类比**：能量被“倒”着搬出来，所以极性反过来。\n\n**对应 STM32**：需要负电源（如运放双极性供电）时可用这类拓扑。\n\n**易错点**：B 是 Buck、C 是 Boost，D 否认占空比作用，都不对。"
    },
    {
      "id": "bd-014",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "隔离电源",
        "变压器"
      ],
      "question": "当输入与输出之间需要电气隔离（为了安全、断开地环路）时，开关电源要靠变压器耦合能量。关于正激与反激，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "反激在开关导通时直接向次级传能，正激导通时先储能、关断再释放"
        },
        {
          "key": "B",
          "text": "正激反激都不需要变压器，只靠光耦即可实现初次级之间的隔离"
        },
        {
          "key": "C",
          "text": "正激在开关导通时直接向次级传能，反激导通时先储能、关断再释放到输出"
        },
        {
          "key": "D",
          "text": "两者都在开关导通时直接传能，区别只在变压器的匝数比不同而已"
        }
      ],
      "answer": "C",
      "explanation": "**为什么隔离**：非隔离拓扑输入输出直接相连，遇到高压或地环路需求时要用变压器把两侧电气断开。\n\n**两种方式**：正激（Forward）在开关导通时直接把能量传到次级；反激（Flyback）导通时先把能量存进变压器，关断时再释放给输出，适合小功率。\n\n**类比**：正激像同步传送带，反激像先存仓库再发货。\n\n**对应 STM32**：隔离电源常配合光耦反馈，AC-DC 适配器多为反激结构。\n\n**易错点**：B 把两者说反，D 光耦只能传信号不能传能量。"
    },
    {
      "id": "bd-015",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "PDN",
        "电源完整性"
      ],
      "question": "PDN（电源分配网络）研究电源完整性。当芯片内部大量晶体管瞬间同时开关、突然抽取大电流时，要保证的是？",
      "options": [
        {
          "key": "A",
          "text": "开关电源的占空比保持恒定，使其工作频率不会随负载而变化"
        },
        {
          "key": "B",
          "text": "芯片电源引脚电压不发生明显跌落，避免“地弹/电源弹”导致逻辑出错"
        },
        {
          "key": "C",
          "text": "输入电压被抬升到更高，让芯片内核可以运行在更高的主频上"
        },
        {
          "key": "D",
          "text": "电池总容量不被瞬间抽干，保证设备整体的续航时间不会缩短"
        }
      ],
      "answer": "B",
      "explanation": "**概念**：PDN 指从稳压器输出到芯片电源引脚之间的整个供电网络。\n\n**问题**：内核瞬间大量开关、电流突变（di/dt 很大），若供不上，电源引脚电压会瞬间跌落（电源弹）或地电位上跳（地弹），可能误判逻辑。\n\n**类比**：很多人同时开水龙头，总管水压瞬间掉下来。\n\n**对应 STM32**：这正是每个 VDD 旁都要放去耦电容、电源引脚要多打过孔的原因。\n\n**易错点**：B 谈容量、C 谈占空比、D 谈升压，都不是 PDN 要解决的问题。"
    },
    {
      "id": "bd-016",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "PDN",
        "目标阻抗"
      ],
      "question": "PDN 设计中用“目标阻抗 Ztarget”衡量供电是否合格，其计算式是？",
      "options": [
        {
          "key": "A",
          "text": "去耦电容的容值乘开关频率，得到的量单位是法拉"
        },
        {
          "key": "B",
          "text": "最大瞬态电流变化量 ΔI 除以允许的电压波动（纹波）"
        },
        {
          "key": "C",
          "text": "允许的电压波动（纹波）除以最大瞬态电流变化量 ΔI"
        },
        {
          "key": "D",
          "text": "输入电压除以输出电压，本质就是 LDO 的效率倒数"
        }
      ],
      "answer": "C",
      "explanation": "**公式**：Ztarget = 允许的电压波动 / 最大瞬态电流变化 ΔI。\n\n**判据**：在关心的频率范围内，只要 PDN 的实际阻抗都低于目标阻抗，电压波动就不会超标。\n\n**类比**：给水管阻力设个上限，再多的人同时用水，水压也掉不到警戒线以下。\n\n**对应 STM32**：去耦电容、低感走线都是为了把 PDN 实际阻抗压到目标值以下。\n\n**易错点**：B 分子分母颠倒，C 混到效率，D 单位和公式都不对。"
    },
    {
      "id": "bd-017",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "去耦电容",
        "PDN"
      ],
      "question": "芯片电源引脚旁紧挨着的去耦电容，最主要的作用是？",
      "options": [
        {
          "key": "A",
          "text": "泄放静电，在焊接插拔时保护内部 MOS，替代 ESD 保护器件"
        },
        {
          "key": "B",
          "text": "增大回路电感，让远处电源的电流变化可以更快传到内核"
        },
        {
          "key": "C",
          "text": "把电源电压进一步升压，保证芯片能拿到高于额定值的供电"
        },
        {
          "key": "D",
          "text": "充当本地储能，芯片瞬间要大电流时就近补能，抑制电压跌落和纹波"
        }
      ],
      "answer": "D",
      "explanation": "**机制**：去耦电容就放在芯片旁边，相当于“本地小蓄水池”，内核瞬间要电流时先由它就近供电，不用等远处电源反应。\n\n**为什么要就近**：走线有电感，离得远救不了急。\n\n**类比**：手边放一杯水，渴了立刻能喝，不用跑老远的水管。\n\n**对应 STM32**：最小系统每个 VDD 旁都有一个 0.1μF，就是这个用途。\n\n**易错点**：电容不能升压（B）；ESD 是 TVS 管的活（C）；走线电感大是坏事（D）。"
    },
    {
      "id": "bd-018",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "去耦电容",
        "谐振频率"
      ],
      "question": "工程上常用“大电容+小电容”搭配做去耦，关于容值与谐振频率的关系，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "容值与谐振频率无关，并联多个电容只是为了增加总容量而已"
        },
        {
          "key": "B",
          "text": "容值越大谐振频率越低，容值越小谐振频率越高，大小搭配覆盖不同频段"
        },
        {
          "key": "C",
          "text": "容值越大谐振频率越高，容值越小谐振频率越低，只需用大电容"
        },
        {
          "key": "D",
          "text": "小电容谐振频率低、专管低频，大电容谐振频率高、专管高频"
        }
      ],
      "answer": "B",
      "explanation": "**常考结论**：去耦电容容值越大，自谐振频率越低；容值越小，谐振频率越高。\n\n**为什么搭配**：大电容（如 10μF）覆盖低频、小电容（0.1μF）覆盖高频，合起来在更宽频段都呈低阻抗。\n\n**类比**：大水库管长期、小水杯管应急，各管一段。\n\n**对应 STM32**：板上常见 0.1μF 紧贴引脚、再加 10μF bulk 电容的组合。\n\n**易错点**：B、D 把容值与谐振频率关系说反，C 否认其频段意义。"
    },
    {
      "id": "bd-019",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "PDN",
        "回路电感"
      ],
      "question": "为抑制电源噪声，需要减小电源回路的电感。下列做法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "缩短走线、加宽走线、电源脚多打过孔、让电源平面与地平面相邻靠近"
        },
        {
          "key": "B",
          "text": "提高负载电流跳变速度（di/dt 变大），让噪声变小、回路更稳定"
        },
        {
          "key": "C",
          "text": "把去耦电容尽量放远，靠长走线的电阻来吸收高频噪声干扰"
        },
        {
          "key": "D",
          "text": "拉长并变细电源走线，让回路面积尽量大，从而减小回路的电感"
        }
      ],
      "answer": "A",
      "explanation": "**减小电感的方法**：缩短走线长度、加大走线宽度、电源脚多打过孔、让电源平面和地平面相邻并尽量靠近（缩小回路面积）。\n\n**关键提醒**：提高负载电流跳变速度（di/dt 变大）会让噪声更严重，不是改善手段。\n\n**类比**：回路越短越粗、来回线贴得越近，“惯性”越小。\n\n**对应 STM32**：去耦电容紧贴引脚、就近打过孔到地，就是在缩小这个回路。\n\n**易错点**：B 增大回路面积反增电感，C 方向反，D 放远会失效。"
    },
    {
      "id": "bd-020",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "磁珠",
        "电源滤波"
      ],
      "question": "电源进入芯片前常串一个磁珠，再配合电容滤波。关于磁珠，正确的认识是？",
      "options": [
        {
          "key": "A",
          "text": "磁珠是耗能元件，把高频噪声能量变成热，主要抑制高频干扰"
        },
        {
          "key": "B",
          "text": "磁珠对直流电阻很大，会显著降低供电电压、不能串在电源上"
        },
        {
          "key": "C",
          "text": "磁珠是储能元件，把高频能量存起来再释放，不产生损耗"
        },
        {
          "key": "D",
          "text": "磁珠只在低频起作用，频率越高阻抗越小、噪声越容易通过"
        }
      ],
      "answer": "A",
      "explanation": "**本质**：磁珠是耗能元件，高频时呈高阻抗，把高频噪声能量转化为热；直流时阻抗很小，不影响正常供电。\n\n**纠偏**：题库里有“磁珠是储能元件”的错误说法——真正储能的是电感和电容。\n\n**类比**：像只对高频“摩擦生热”的阻尼器，对平稳直流几乎无感。\n\n**对应 STM32**：VDDA 前常串磁珠+电容，给 ADC 滤掉高频噪声。\n\n**易错点**：B 把磁珠当储能，C 夸大直流电阻，D 频率特性说反。"
    },
    {
      "id": "bd-021",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "信号完整性",
        "阻抗匹配"
      ],
      "question": "高速时钟信号走在 PCB 上，若末端阻抗不连续，信号会反射形成过冲和振铃。工程上最常用的抑制办法是？",
      "options": [
        {
          "key": "A",
          "text": "把走线尽量加长并变细，让信号在长走线上自然衰减掉反射回来的能量"
        },
        {
          "key": "B",
          "text": "给信号线串一个磁珠，靠磁珠把高频时钟里面的直流分量也一起消耗掉"
        },
        {
          "key": "C",
          "text": "在源端串联一个小电阻（如 22~33Ω），让源端与走线阻抗匹配以吸收反射"
        },
        {
          "key": "D",
          "text": "在信号线上并联一个大电容到地，把整个信号边沿彻底滤平、不让它再跳变"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要**：低速时导线就是导线，高速时走线变成“传输线”，阻抗不连续处信号会像光遇到镜面一样反射，形成过冲、振铃。\n\n**怎么做到**：源端串小电阻做阻抗匹配，让反射回来的能量被电阻吸收，不再来回弹。\n\n**类比**：消音室的吸音材料，让声音不反射形成回声。\n\n**对应 STM32**：高速时钟、外部存储器数据线常串 22~33Ω 排阻。\n\n**易错点**：B 会把有用边沿滤坏，D 磁珠不该消耗直流分量，C 长走线反而加剧问题。"
    },
    {
      "id": "bd-022",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "差分信号",
        "抗干扰"
      ],
      "question": "差分信号用一对线 D+、D- 传输，接收端只看两者的电压差。它抗共模干扰能力强的根本原因是？",
      "options": [
        {
          "key": "A",
          "text": "差分线的电压比单端高一倍，靠更大的电压把干扰强行压下去"
        },
        {
          "key": "B",
          "text": "两根线分别走数字和模拟地，干扰被引导到不同的地平面泄放"
        },
        {
          "key": "C",
          "text": "差分线不需要回流路径，没有回路就不会感应任何外界干扰"
        },
        {
          "key": "D",
          "text": "外界干扰几乎同时、等量地耦合到两根线上，做差时共模干扰被抵消"
        }
      ],
      "answer": "D",
      "explanation": "**机制**：两根线紧挨着走，外界噪声对它们的影响几乎相同（共模），接收端做减法，相同部分被抵消，只留下相反的有效信号。\n\n**为什么抗干扰**：干扰是“共模”的，有效信号是“差模”的，一减就分开了。\n\n**类比**：两个人同时听到同样的背景噪声，只比较彼此说话的差异，噪声被对消。\n\n**对应 STM32**：USB、CAN、RS485、LVDS 都用差分，所以能在嘈杂环境传得远。\n\n**易错点**：C 差分电压通常更小，D 差分一样需要回流路径，B 与地平面无关。"
    },
    {
      "id": "bd-023",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "噪声容限",
        "电平标准"
      ],
      "question": "“噪声容限（Noise Margin）”衡量一个门电路抵抗噪声、不被误判的能力。高电平噪声容限 NMH 等于？",
      "options": [
        {
          "key": "A",
          "text": "前级输出的最大低电平 VOL 加上后级识别低电平的最高 VIL"
        },
        {
          "key": "B",
          "text": "后级识别高电平所需的最低 VIH 减去前级输出的最小高电平 VOH"
        },
        {
          "key": "C",
          "text": "电源电压 VDD 直接减去地电位 0，与输入输出电平没有关系"
        },
        {
          "key": "D",
          "text": "前级输出的最小高电平 VOH 减去后级识别高电平所需的最低 VIH"
        }
      ],
      "answer": "D",
      "explanation": "**定义**：NMH = VOH(min) - VIH(min)，即前级输出的高电平比后级认定高电平的门槛高出多少，这部分余量就是能容忍的噪声。\n\n**为什么需要**：信号叠上噪声后，只要没越过门槛，就不会被误判成别的电平。\n\n**类比**：门槛比实际水位低一截，水面晃悠也不会误跨过门槛。\n\n**对应 STM32**：GPIO 输入有 VIH/VIL 阈值，3.3V 系统不能直接接 5V 信号也是电平匹配问题。\n\n**易错点**：B 分子分母颠倒，C 是低电平相关，D 把噪声容限当成电源电压。"
    },
    {
      "id": "bd-024",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "单端信号",
        "差分信号"
      ],
      "question": "关于单端信号与差分信号的对比，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "单端抗干扰强、适合远距离；差分抗干扰弱、只能用于芯片内部短距离"
        },
        {
          "key": "B",
          "text": "单端以对地参考电压表示信号、线少但抗干扰弱；差分用两根线的压差、抗干扰强"
        },
        {
          "key": "C",
          "text": "单端用两根线的压差、抗干扰强；差分以对地参考电压来表示、线少"
        },
        {
          "key": "D",
          "text": "单端和差分都以对地参考电压表示，区别只在信号线的粗细程度不同"
        }
      ],
      "answer": "B",
      "explanation": "**单端**：一根信号线对地，靠绝对电压表示 0/1，线少、简单，但容易受共模噪声影响，适合板内短距离。\n\n**差分**：两根线靠压差表示，抗干扰强、能传更远，但线多、电路复杂。\n\n**类比**：单端像一个人独唱，差分像两人对唱、只听差异。\n\n**对应 STM32**：普通 GPIO 是单端，USB/CAN/RS485 是差分。\n\n**易错点**：B、D 把两者特点说反，C 否认本质区别。"
    },
    {
      "id": "bd-025",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "CMOS电平",
        "GPIO"
      ],
      "question": "一个 3.3V 供电的 CMOS 输入门，判断输入是高电平还是低电平，依据是？",
      "options": [
        {
          "key": "A",
          "text": "输入电压与内部高低阈值（VIH/VIL）比较，落在阈值区间外才被确定"
        },
        {
          "key": "B",
          "text": "输入信号的频率高低，频率超过一定的数值之后就一律判为高电平"
        },
        {
          "key": "C",
          "text": "输入电流是否大于某个固定值，CMOS 门靠电流大小而非电压判断"
        },
        {
          "key": "D",
          "text": "输入引脚的内阻大小，内阻小判高、内阻大判低，与输入电压无关"
        }
      ],
      "answer": "A",
      "explanation": "**机制**：CMOS 输入是电压控制器件，输入阻抗极高、几乎不取电流，内部用 VIH/VIL 两个阈值判断电平；中间一段是不确定区。\n\n**为什么引脚不能悬空**：悬空时电压可能落在不确定区，输入随机跳变、还增加功耗，所以要上拉或下拉给个确定电平。\n\n**类比**：有上下两道门槛，站在中间地带身份不明。\n\n**对应 STM32**：未用 GPIO 要配置成上下拉或模拟模式，避免悬空。\n\n**易错点**：B、D 用电流/内阻判断是错的，CMOS 几乎无输入电流；C 频率与电平判断无关。"
    },
    {
      "id": "bd-026",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "LVDS",
        "差分信号"
      ],
      "question": "LVDS（低压差分信号）能用很低的电压摆幅跑到很高的速率，主要靠什么保证可靠？",
      "options": [
        {
          "key": "A",
          "text": "用单端对地传输，省去一根线使寄生电容最小、速率最高"
        },
        {
          "key": "B",
          "text": "差分传输加恒流驱动，摆幅小、边沿快，共模干扰被抑制，适合高速"
        },
        {
          "key": "C",
          "text": "把电压摆幅加到最大，靠很高的电平强行突破噪声实现高速传输"
        },
        {
          "key": "D",
          "text": "取消终端电阻，让信号全反射来增强接收端的电压幅度"
        }
      ],
      "answer": "B",
      "explanation": "**机制**：LVDS 用恒流源驱动差分对、终端接 100Ω 电阻，电压摆幅只有约 350mV，边沿快、功耗低、开关噪声小，差分又抑制共模干扰。\n\n**为什么摆幅小还能可靠**：靠的是差分抗干扰和精确的电流驱动，而不是高电压。\n\n**类比**：用很小但很精准的动作快速传递，比大动作更省力、更快。\n\n**对应 STM32**：高速并行显示、摄像头 MIPI、FPGA 间高速链路常见 LVDS。\n\n**易错点**：B 高摆幅反而慢且费电，C 必须有终端电阻，D LVDS 是差分不是单端。"
    },
    {
      "id": "bd-027",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "建立时间",
        "时序"
      ],
      "question": "触发器在时钟有效沿采样数据，“建立时间 tSU（Setup Time）”指的是？",
      "options": [
        {
          "key": "A",
          "text": "时钟沿到来之前，数据必须提前稳定保持有效的最小时间"
        },
        {
          "key": "B",
          "text": "时钟信号从低电平跳变到高电平所花费的上升时间"
        },
        {
          "key": "C",
          "text": "时钟沿到来之后，数据还需要继续保持稳定的最小时间"
        },
        {
          "key": "D",
          "text": "数据从一个触发器传到下一个触发器所需的最大传播延迟"
        }
      ],
      "answer": "A",
      "explanation": "**定义**：建立时间是时钟采样沿之前，数据必须已经稳定就绪的最小时间，给内部电路“看清楚”的时间。\n\n**为什么需要**：触发器内部锁存需要时间，数据不能踩着点才到。\n\n**类比**：火车发车前乘客必须提前到站检票，不能等车开了才到。\n\n**对应 STM32**：读外部 SPI/并口器件时，若建立时间不满足会采到错误数据，要降速或调时序。\n\n**易错点**：B 是保持时间，C 是时钟上升时间，D 是传播延迟，别混。"
    },
    {
      "id": "bd-028",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "保持时间",
        "时序"
      ],
      "question": "“保持时间 tHD（Hold Time）”指的是？",
      "options": [
        {
          "key": "A",
          "text": "数据保持为高电平的时间，与时钟沿没有任何关系"
        },
        {
          "key": "B",
          "text": "时钟沿到来之前，数据必须提前稳定有效的最小时间"
        },
        {
          "key": "C",
          "text": "时钟高电平持续的时间，决定了触发器能工作的最高频率"
        },
        {
          "key": "D",
          "text": "时钟沿到来之后，数据还必须继续保持稳定不变的最小时间"
        }
      ],
      "answer": "D",
      "explanation": "**定义**：保持时间是时钟采样沿之后，数据还不能立刻改变、要继续维持的最小时间。\n\n**为什么需要**：沿触发后内部还要一点时间完成可靠锁存，数据马上变会锁错。\n\n**类比**：火车开动后乘客还得在座位上坐稳一会儿，不能立刻起身。\n\n**对应 STM32**：SPI 输出数据在时钟沿后要保持足够时间，外部器件才能正确锁存。\n\n**易错点**：B 是建立时间，C 是时钟脉宽，D 把保持时间误解成高电平时间。"
    },
    {
      "id": "bd-029",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "亚稳态",
        "时序"
      ],
      "question": "当数据在时钟有效沿附近变化、违反建立或保持时间时，触发器可能进入“亚稳态”，其表现是？",
      "options": [
        {
          "key": "A",
          "text": "时钟停止振荡，整个数字系统的时钟信号被强制地复位为零"
        },
        {
          "key": "B",
          "text": "触发器永久损坏，之后无论输入什么信号都不再随时钟去翻转"
        },
        {
          "key": "C",
          "text": "输出一段时间内停在非 0 非 1 的中间电平振荡，最终才随机收敛"
        },
        {
          "key": "D",
          "text": "输出立刻被锁定为确定的 0 或 1，且其结果与输入完全一致"
        }
      ],
      "answer": "C",
      "explanation": "**机制**：建立/保持时间被违反时，内部锁存器来不及稳定，输出进入非 0 非 1 的中间态并停留随机时间，最后才收敛到 0 或 1，结果不可预测。\n\n**怎么降低风险**：用多级触发器同步（同步器）、让异步信号先过两级寄存器，给亚稳态收敛时间。\n\n**类比**：球正好落在刀刃上，晃半天才随机倒向一边。\n\n**对应 STM32**：外部异步信号（按键、其他时钟域）进同步系统要先打两拍，就是防亚稳态。\n\n**易错点**：B 结果不可预测，C 亚稳态不会损坏器件，D 时钟不会停。"
    },
    {
      "id": "bd-030",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "竞争冒险",
        "毛刺"
      ],
      "question": "组合逻辑中，信号经不同路径到达同一个门的延迟不同，输出可能瞬间出现不该有的窄脉冲，称为？",
      "options": [
        {
          "key": "A",
          "text": "竞争冒险（毛刺），可通过加选通、滤波或同步打拍消除其影响"
        },
        {
          "key": "B",
          "text": "亚稳态现象，必须用多级触发器组成的同步器才能彻底消除"
        },
        {
          "key": "C",
          "text": "时钟抖动现象，由晶振相位噪声引起，只能换更高精度晶振"
        },
        {
          "key": "D",
          "text": "地弹噪声现象，要靠增加去耦电容和电源平面来解决"
        }
      ],
      "answer": "A",
      "explanation": "**机制**：同一信号沿不同路径延迟不同，到达汇合门有先有后，输出在稳定前冒出一个窄毛刺，叫竞争冒险。\n\n**怎么消除**：输出加寄存器用时钟同步打拍、加选通信号避开跳变瞬间、或加小电容滤波。\n\n**类比**：两个人走不同长短的路到同一门口，错开到达时门会短暂误开。\n\n**对应 STM32**：纯组合逻辑输出在时钟沿采样最稳，所以状态机输出尽量打一拍。\n\n**易错点**：B 亚稳态发生在触发器、C 是电源问题、D 是时钟问题，成因不同。"
    },
    {
      "id": "bd-031",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "Flash",
        "SRAM",
        "存储器"
      ],
      "question": "STM32 里程序存在 Flash、运行变量存在 SRAM。断电后两者的内容分别会怎样？",
      "options": [
        {
          "key": "A",
          "text": "两者的内容都不会丢失，断电之后变量和程序都能原样保留"
        },
        {
          "key": "B",
          "text": "两者的内容都会丢失，重新上电之后必须重新烧录程序"
        },
        {
          "key": "C",
          "text": "Flash 内容不丢失（非易失），SRAM 内容丢失（易失）"
        },
        {
          "key": "D",
          "text": "Flash 内容丢失（易失），SRAM 内容不丢失（非易失）"
        }
      ],
      "answer": "C",
      "explanation": "**Flash**：非易失，靠浮栅/电荷存储，断电后程序仍在，所以代码烧一次就能长期保存。\n\n**SRAM**：易失，靠触发器持续供电保持数据，一断电变量全没。\n\n**类比**：Flash 像写在纸上的笔记，SRAM 像记在脑子里、断电（睡着）就忘。\n\n**对应 STM32**：const 常量可进 Flash，普通全局变量在 SRAM，掉电要保存的数据得写 Flash 或加 EEPROM。\n\n**易错点**：B 说反，C 误以为 SRAM 能保持，D 忽略了 Flash 不丢。"
    },
    {
      "id": "bd-032",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "DRAM",
        "刷新"
      ],
      "question": "DRAM（动态 RAM）用电容存储电荷来表示数据，因此它必须定期“刷新”，原因是？",
      "options": [
        {
          "key": "A",
          "text": "电容的容量会随温度变小，刷新动作是为了重新校准容值"
        },
        {
          "key": "B",
          "text": "刷新是为把数据从 Flash 搬到 DRAM，不刷新无法读程序"
        },
        {
          "key": "C",
          "text": "刷新用来清除 DRAM 里的旧数据，让每个单元都归零"
        },
        {
          "key": "D",
          "text": "电容会发生漏电，电荷随时间逐渐流失，不刷新数据就会丢失"
        }
      ],
      "answer": "D",
      "explanation": "**机制**：DRAM 每个存储单元是一个电容加一个管，靠电容有无电荷表示 1/0；电容会漏电，所以每隔几毫秒要读出并重新充电（刷新），否则数据丢失。\n\n**对比 SRAM**：SRAM 用触发器、不用刷新、速度快但单元大、贵；DRAM 密度高、便宜但要刷新。\n\n**类比**：像漏水的杯子，得定期补水，不然就空了。\n\n**对应 STM32**：MCU 片上多用 SRAM（无需刷新）；外接大容量 SDRAM 时控制器要自动发刷新命令。\n\n**易错点**：B 容值不变，C 刷新与搬程序无关，D 刷新是保持数据不是清零。"
    },
    {
      "id": "bd-033",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "易失性",
        "存储器分类"
      ],
      "question": "下列存储器中，属于“非易失、断电后数据仍保留”的一组是？",
      "options": [
        {
          "key": "A",
          "text": "DRAM、EEPROM、Cache，断电后数据都能继续保留"
        },
        {
          "key": "B",
          "text": "Flash、EEPROM、ROM，断电后数据都能继续保留"
        },
        {
          "key": "C",
          "text": "SRAM、Flash、寄存器，断电后数据都能继续保留"
        },
        {
          "key": "D",
          "text": "SRAM、DRAM、Cache，断电后数据都能继续保留"
        }
      ],
      "answer": "B",
      "explanation": "**分类**：非易失包括 ROM、Flash、EEPROM；易失包括 SRAM、DRAM、Cache、寄存器，都要持续供电。\n\n**怎么记**：能“烧录/写进去长期保存”的多是非易失，靠电维持的是易失。\n\n**类比**：非易失是硬盘/笔记本，易失是临时草稿。\n\n**对应 STM32**：固件、校准参数放 Flash/EEPROM；堆栈、变量放 SRAM。\n\n**易错点**：B、C、D 里都混入了 SRAM/DRAM/Cache 这些易失件。"
    },
    {
      "id": "bd-034",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "存储器",
        "程序运行"
      ],
      "question": "MCU 为什么用 Flash 存程序、却用 SRAM 存运行中的变量，而不是都用同一种？",
      "options": [
        {
          "key": "A",
          "text": "Flash 读写速度比 SRAM 快，所以频繁变化的变量应放在 Flash"
        },
        {
          "key": "B",
          "text": "这两种存储器只是容量大小不同，易失性和读写速度都没有任何实质差别"
        },
        {
          "key": "C",
          "text": "SRAM 是非易失的，断电后变量不丢，所以比 Flash 更适合存程序"
        },
        {
          "key": "D",
          "text": "Flash 非易失但写入慢，适合存代码；SRAM 读写快，适合频繁变化的变量"
        }
      ],
      "answer": "D",
      "explanation": "**权衡**：Flash 非易失、容量大、便宜，但擦写慢、有擦写次数限制，适合存不常改的代码；SRAM 随机读写极快、可无限次改写，但易失、贵，适合频繁变化的变量和堆栈。\n\n**为什么这样分工**：让每种存储器干自己最擅长的事，兼顾“掉电不丢”和“高速改写”。\n\n**类比**：书架（Flash）放长期资料，书桌（SRAM）放正在用的东西。\n\n**对应 STM32**：链接脚本里 .text 放 Flash、.data/.bss/堆栈放 SRAM。\n\n**易错点**：B 速度说反，C SRAM 易失，D 否认两者差别。"
    },
    {
      "id": "bd-035",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "时钟",
        "同步"
      ],
      "question": "数字芯片为什么需要一个时钟信号来驱动？时钟在同步系统里扮演的角色是？",
      "options": [
        {
          "key": "A",
          "text": "提供芯片工作所需要的电能，时钟频率越高供电电压就越大"
        },
        {
          "key": "B",
          "text": "用来传输实际数据，时钟线上所承载的就是实际运算结果"
        },
        {
          "key": "C",
          "text": "只在调试的时候需要，正常运行时可以完全去掉时钟信号不用"
        },
        {
          "key": "D",
          "text": "提供统一节拍，让所有触发器在同一时刻更新，保证动作有序、可预测"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要**：数字电路里大量触发器要协同动作，时钟提供统一节拍，大家都在沿上更新，前一级结果才不会被提前/延后打乱。\n\n**怎么做到**：用稳定的周期方波做全局基准，所有时序都相对它计算。\n\n**类比**：乐队的指挥/节拍器，所有人跟着同一拍子演奏才不乱。\n\n**对应 STM32**：CPU 取指、外设通信、定时器计数全靠时钟；没时钟内核就不执行指令。\n\n**易错点**：B 时钟不供电，C 时钟不传数据，D 去掉时钟系统无法运行。"
    },
    {
      "id": "bd-036",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "晶振",
        "RC振荡器"
      ],
      "question": "同样是产生时钟，外部晶振（HSE）和内部 RC 振荡器（HSI）相比，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "RC 振荡器精度比晶振高，对时序要求高的场合应优先用 RC"
        },
        {
          "key": "B",
          "text": "晶振精度高、稳定但成本高、怕振动；RC 便宜、可快速启动但精度差"
        },
        {
          "key": "C",
          "text": "晶振不需要任何外部元件，RC 必须外接两个负载电容才能起振"
        },
        {
          "key": "D",
          "text": "晶振和 RC 精度完全相同，区别只在占用的电路板面积不同"
        }
      ],
      "answer": "B",
      "explanation": "**晶振**：靠石英机械谐振，频率精度和稳定度高、温漂小，但要外接负载电容、成本高、怕振动。\n\n**RC**：靠电阻电容充放电，集成在片内、上电快、便宜，但精度和温漂较差。\n\n**类比**：晶振像精密机械表，RC 像便宜电子表，够用但不准。\n\n**对应 STM32**：对精度要求高的串口、USB、CAN 用 HSE；要求不高或快速启动可用 HSI。\n\n**易错点**：B 精度说反，D 负载电容是晶振需要的，C 否认精度差别。"
    },
    {
      "id": "bd-037",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "PLL",
        "倍频"
      ],
      "question": "外部晶振常只有 8MHz，但 STM32 内核能跑到 168MHz，靠的是 PLL（锁相环），其作用是？",
      "options": [
        {
          "key": "A",
          "text": "产生一个与晶振完全无关的新频率，不需要任何参考时钟的输入"
        },
        {
          "key": "B",
          "text": "对输入频率倍频（也可分频），用较低参考时钟产生更高的系统时钟"
        },
        {
          "key": "C",
          "text": "只起滤波的作用，把晶振的抖动滤除掉但不改变输出频率"
        },
        {
          "key": "D",
          "text": "把输入的电压放大，靠提高供电电压来让内核运行在更高频率"
        }
      ],
      "answer": "B",
      "explanation": "**机制**：PLL 用反馈环路把外部稳定参考时钟锁定，并按倍频系数（配合分频）产生高很多倍的频率，同时保持与参考同源的稳定度。\n\n**为什么不直接做高频晶振**：高频晶振贵、难、功耗大，用低频高精度晶振+PLL 倍频更划算。\n\n**类比**：用准确的慢节拍做基准，靠齿轮倍频变出快节拍，准头还在。\n\n**对应 STM32**：时钟树里 HSE 经 PLL 倍频到 168MHz 给内核，再分频给各外设。\n\n**易错点**：B 与电压无关，C PLL 必须有参考，D PLL 会改变频率。"
    },
    {
      "id": "bd-038",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "MOS管",
        "开关"
      ],
      "question": "增强型 NMOS 用作开关，要让它从截止变导通，栅源电压 VGS 需满足？",
      "options": [
        {
          "key": "A",
          "text": "VGS 大于开启阈值 VGS(th)，NMOS 栅极电压要明显高于源极"
        },
        {
          "key": "B",
          "text": "只看漏源电压 VDS，与栅极电压 VGS 之间没有任何的关系"
        },
        {
          "key": "C",
          "text": "VGS 小于开启阈值 VGS(th)，栅极电压低于源极时才会导通"
        },
        {
          "key": "D",
          "text": "VGS 等于 0 即可，NMOS 在零偏置状态时默认完全导通"
        }
      ],
      "answer": "A",
      "explanation": "**机制**：MOS 是电压控制器件，栅极几乎不取电流；NMOS 当 VGS 超过开启阈值 VGS(th) 时形成导电沟道导通，否则截止。\n\n**为什么是电压控制**：栅极靠电场吸引载流子，不需要持续电流，所以驱动功耗低。\n\n**类比**：栅极像电阀门，电压够高才“吸”开通道。\n\n**对应 STM32**：GPIO 推挽输出里就是一对 PMOS/NMOS；高边 NMOS 驱动还要自举把栅极抬到高于源极。\n\n**易错点**：B 方向反，C 增强型零偏是截止，D 栅极电压才是控制关键。"
    },
    {
      "id": "bd-039",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "三极管",
        "开关"
      ],
      "question": "NPN 三极管当开关用，工作在饱和区（导通）和截止区（关断）。要使其可靠饱和导通，应？",
      "options": [
        {
          "key": "A",
          "text": "把基极电流减到零，靠集电极自身的电压让管子完全地导通"
        },
        {
          "key": "B",
          "text": "让基极注入足够大电流，使集电极电流达到饱和、CE 间压降很小"
        },
        {
          "key": "C",
          "text": "给基极加上反向电压，让发射结反偏来增强其导通能力"
        },
        {
          "key": "D",
          "text": "只提高集电极的电压，与基极电流的大小没有任何关系"
        }
      ],
      "answer": "B",
      "explanation": "**机制**：三极管是电流控制器件，基极小电流控制集电极大电流（IC≈βIB）；基极电流足够大让管子进入饱和，CE 压降很小相当于开关闭合；基极电流为零则截止相当于断开。\n\n**对比 MOS**：三极管靠电流、MOS 靠电压；数字开关里 MOS 更省电，所以芯片内部主要用 MOS。\n\n**类比**：基极像开关的“控制手柄”，用小力拨动大电流。\n\n**对应 STM32**：GPIO 驱动三极管要给基极限流电阻，保证饱和又不超基极电流。\n\n**易错点**：B、C 反偏/零电流是截止，D 三极管受基极电流控制。"
    },
    {
      "id": "bd-040",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "开漏",
        "上拉电阻"
      ],
      "question": "开漏（Open-Drain）输出内部只有一个下拉 NMOS、没有上拉 PMOS。关于它的说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "只能主动拉低，输出高电平必须靠外部上拉电阻，可用于电平转换和线与"
        },
        {
          "key": "B",
          "text": "能够主动输出高电平，不需要任何上拉电阻，和推挽输出完全一样"
        },
        {
          "key": "C",
          "text": "只能主动输出高电平，拉低要靠外部的下拉电阻才能够实现"
        },
        {
          "key": "D",
          "text": "开漏输出不能拉低也不能拉高，只能处于高阻悬空的状态中"
        }
      ],
      "answer": "A",
      "explanation": "**机制**：开漏只有 NMOS 到地，导通时拉低，关断时呈高阻，高电平要靠外部（或内部）上拉电阻把线“拉”上去。\n\n**用途**：多个设备共线（I2C SDA/SCL、1-Wire）、不同电压系统间电平转换、线与逻辑。\n\n**类比**：像只能往下拽的手，松手后靠橡皮筋（上拉电阻）拉回高处。\n\n**对应 STM32**：I2C 引脚必须配开漏+上拉；普通 GPIO 默认推挽能主动拉高拉低。\n\n**易错点**：B 开漏不能主动拉高，C 方向反，D 它能主动拉低。"
    },
    {
      "id": "bd-041",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "冯诺依曼",
        "哈佛结构"
      ],
      "question": "冯诺依曼结构和哈佛结构最核心的区别，在于指令和数据的存储与总线安排。下列对比正确的是？",
      "options": [
        {
          "key": "A",
          "text": "两者都分开存储和总线，区别只在于外部晶振的最高工作频率不同"
        },
        {
          "key": "B",
          "text": "冯诺依曼指令数据分开存储；哈佛共用存储和总线，取指访存都要排队"
        },
        {
          "key": "C",
          "text": "冯诺依曼指令数据共用存储和总线；哈佛分开存储、独立总线，可并行取指访存"
        },
        {
          "key": "D",
          "text": "两者都共用存储和总线，区别只在于 CPU 一次能处理的数据位数"
        }
      ],
      "answer": "C",
      "explanation": "**冯诺依曼**：指令和数据放在同一存储空间、共用一条总线，取指和访存不能同时进行。\n\n**哈佛**：指令、数据分开存储并配独立总线，可同一周期一边取指一边读数据，吞吐高。\n\n**类比**：冯诺依曼像一个窗口既取货又取单要排队，哈佛像两个窗口同时办。\n\n**对应 STM32**：Cortex-M 内部 ICode/DCode 总线是哈佛式，对程序员又呈现统一 4GB 地址空间。\n\n**易错点**：B 把两者说反，C、D 否认总线/存储结构这一本质区别。"
    },
    {
      "id": "bd-042",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "统一编址",
        "独立编址"
      ],
      "question": "外设寄存器的访问有“统一编址”和“独立编址”两种方式。ARM Cortex-M 采用统一编址，其含义是？",
      "options": [
        {
          "key": "A",
          "text": "外设寄存器和内存地址完全相同，读写时由硬件随机决定访问谁"
        },
        {
          "key": "B",
          "text": "外设寄存器有独立地址空间，必须用专门的 I/O 指令才能访问"
        },
        {
          "key": "C",
          "text": "外设寄存器和内存共用一个地址空间，用普通的访存指令就能读写外设"
        },
        {
          "key": "D",
          "text": "外设寄存器不占地址，靠中断号来区分不同的外设和寄存器"
        }
      ],
      "answer": "C",
      "explanation": "**统一编址（存储器映射 I/O）**：把外设寄存器映射到同一地址空间的特定地址，CPU 用普通的 load/store 指令即可操作，无需专用 I/O 指令。\n\n**独立编址**：I/O 单独空间，要专用指令（如 x86 的 IN/OUT）。\n\n**类比**：统一编址像给每个外设也编上门牌号，和普通房间用同一套寻址规则。\n\n**对应 STM32**：操作 GPIO->ODR、USART->DR 本质就是读写固定地址，指针解引用即可。\n\n**易错点**：B 是独立编址特征，C 用中断号寻址错误，D 地址不可能重复。"
    },
    {
      "id": "bd-043",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "Cache",
        "高速缓存"
      ],
      "question": "CPU 速度远快于主存，直接访问会频繁等待。Cache（高速缓存）缓解这一矛盾的基本依据是？",
      "options": [
        {
          "key": "A",
          "text": "程序访问具有局部性，近期用到的指令和数据很可能马上再被用到"
        },
        {
          "key": "B",
          "text": "Cache 是非易失存储器，断电后仍能保留 CPU 正在处理的数据"
        },
        {
          "key": "C",
          "text": "Cache 用更快的晶振单独驱动，与 CPU 的执行频率完全无关"
        },
        {
          "key": "D",
          "text": "Cache 容量比主存大，能把整个主存的内容全部复制一份进来"
        }
      ],
      "answer": "A",
      "explanation": "**原理**：程序存在时间局部性（刚访问的很快再访问）和空间局部性（相邻地址很快被访问），把这些内容放进小而快的 Cache，CPU 多数情况能直接命中，不必等慢速主存。\n\n**为什么能提速**：命中时访问延迟极低，命中率高则平均访问时间大幅下降。\n\n**类比**：把常用文件从远处仓库搬到手边抽屉，取用快。\n\n**对应 STM32**：Cortex-M7 带 L1 I/D Cache，跑 Linux/高性能场景要注意 cache 与 DMA 的一致性。\n\n**易错点**：B Cache 容量小，C 与晶振无关，D Cache 是易失的。"
    },
    {
      "id": "bd-044",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "Cache",
        "命中率"
      ],
      "question": "Cache 命中率指访问能在 Cache 中找到的比例。关于“命中”和“未命中”，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "未命中时 CPU 自动停机，必须等人工复位之后才能继续执行程序"
        },
        {
          "key": "B",
          "text": "命中了也要回主存读取；未命中反而直接用 Cache 数据，其速度更快"
        },
        {
          "key": "C",
          "text": "命中率与程序写法无关，无论怎么去组织代码其命中率都是固定不变"
        },
        {
          "key": "D",
          "text": "命中直接用 Cache、速度快；未命中回主存调数据替换进 Cache"
        }
      ],
      "answer": "D",
      "explanation": "**命中**：数据已在 Cache，直接访问、延迟低。\n\n**未命中**：Cache 里没有，需到主存读取，并按替换策略把数据块载入 Cache，这一拍较慢。\n\n**为什么关注命中率**：平均访问时间 = 命中时间 + 未命中率 × 未命中代价，命中率越高越快。\n\n**类比**：手边抽屉有就直接拿，没有才跑仓库、顺便把相关东西一起带回。\n\n**对应 STM32**：连续访问顺序数组、紧凑代码命中率高；随机跳转会拉低命中率。\n\n**易错点**：B 说反，C 未命中不致命，D 代码组织确实影响命中率。"
    },
    {
      "id": "bd-045",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "DMA",
        "数据搬运"
      ],
      "question": "DMA（直接存储器访问）控制器能在不经过 CPU 的情况下搬运数据。它主要解决的问题是？",
      "options": [
        {
          "key": "A",
          "text": "CPU 不会做加法运算，DMA 专门负责执行算术和逻辑类的指令"
        },
        {
          "key": "B",
          "text": "主存的容量不够，DMA 通过压缩数据来腾出更多的可用存储空间"
        },
        {
          "key": "C",
          "text": "大批量搬运占用 CPU，DMA 让外设与内存交换、CPU 并行做别的"
        },
        {
          "key": "D",
          "text": "中断响应太慢，DMA 用来替代中断、完全取消掉所有的中断源"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要**：像 ADC 连续采样、串口收发大块数据，若每字节都靠 CPU 搬，会占用大量时间。\n\n**怎么做到**：DMA 获得总线控制权后，直接在内存与外设（或内存与内存）间搬数据，搬完发中断通知 CPU，期间 CPU 可执行其他任务。\n\n**类比**：老板不必亲自搬每箱货，交给搬运工（DMA），自己继续处理决策。\n\n**对应 STM32**：ADC+DMA、SPI+DMA、UART+DMA 是高频用法，省 CPU、降中断频率。\n\n**易错点**：B DMA 不做运算，C 不压缩数据，D DMA 与中断配合而非取消中断。"
    },
    {
      "id": "bd-046",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "DMA",
        "总线仲裁"
      ],
      "question": "DMA 搬运数据时也要使用系统总线，而 CPU 同样需要总线。两者如何协调？",
      "options": [
        {
          "key": "A",
          "text": "DMA 优先级永远最低，必须等 CPU 完全停机后才能开始搬运"
        },
        {
          "key": "B",
          "text": "由软件轮流手动切换，每次搬运都要程序员手动暂停 CPU 运行"
        },
        {
          "key": "C",
          "text": "DMA 和 CPU 各有一条独立总线，任何时候都能同时访问同一内存"
        },
        {
          "key": "D",
          "text": "由总线仲裁器按优先级分配，DMA 请求总线时 CPU 暂停访存、让出总线"
        }
      ],
      "answer": "D",
      "explanation": "**机制**：DMA 要搬数据前发总线请求，总线仲裁器根据优先级把总线使用权交给 DMA，CPU 在这几个周期暂停访存（可继续做不占总线的事），结束后总线归还。\n\n**为什么感觉不到明显卡顿**：DMA 每次只占很短的总线周期，且整体效率高。\n\n**类比**：搬运工要过通道时，调度员临时让行，用完通道立刻归还。\n\n**对应 STM32**：DMA 与 Cache 共享内存时要注意一致性，DMA 缓冲区常做 cache 维护或置非缓存。\n\n**易错点**：B 没有完全独立的双总线，C DMA 可配高优先级，D 仲裁由硬件自动完成。"
    },
    {
      "id": "bd-047",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "中断",
        "处理流程"
      ],
      "question": "一个中断从触发到处理完成，典型的先后顺序是？",
      "options": [
        {
          "key": "A",
          "text": "中断请求→恢复现场→执行服务程序→保存现场→返回主程序"
        },
        {
          "key": "B",
          "text": "保存现场→中断请求→恢复现场→执行服务程序→返回主程序"
        },
        {
          "key": "C",
          "text": "跳转到服务程序→中断请求→保存现场→返回主程序→恢复现场"
        },
        {
          "key": "D",
          "text": "中断请求→保存现场→跳转到中断服务程序执行→恢复现场→返回主程序"
        }
      ],
      "answer": "D",
      "explanation": "**流程**：外设发中断请求 → CPU 在当前指令结束后响应、自动保存现场（压栈关键寄存器）→ 查中断向量表跳到对应 ISR 执行 → 处理完恢复现场（出栈）→ 返回被打断处继续。\n\n**为什么先保存现场**：ISR 会用到寄存器，不保存就会破坏主程序正在用的数据。\n\n**类比**：临时被叫去接电话，先在书页折角（保存现场），接完回来接着看。\n\n**对应 STM32**：Cortex-M 硬件自动压栈、取向量，ISR 里处理标志位，退出用 BX LR 自动出栈。\n\n**易错点**：B、C、D 都把保存/恢复现场或请求的顺序打乱了。"
    },
    {
      "id": "bd-048",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "中断优先级",
        "嵌套"
      ],
      "question": "关于中断优先级和中断嵌套，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "低优先级中断可打断高优先级 ISR，任何中断都能够随时去嵌套"
        },
        {
          "key": "B",
          "text": "中断优先级只决定上电顺序，与运行时能否嵌套都没有任何关系"
        },
        {
          "key": "C",
          "text": "高优先级中断可打断低优先级 ISR 形成嵌套；同级不能互相打断"
        },
        {
          "key": "D",
          "text": "所有中断严格按先来后到，一旦进入 ISR 就绝不可能被打断"
        }
      ],
      "answer": "C",
      "explanation": "**机制**：NVIC 给每个中断分配优先级，数值越小优先级越高；高优先级中断到来时可抢占低优先级 ISR，实现嵌套；同级之间要等当前 ISR 结束。\n\n**为什么需要优先级**：紧急事件（如故障、实时控制）要能立刻响应，不能被普通任务阻塞。\n\n**类比**：火警响了能打断普通会议，普通访客不能打断正在处理的紧急事件。\n\n**对应 STM32**：NVIC 分抢占优先级和子优先级，配置不当会导致该抢占的不响应或异常。\n\n**易错点**：B 抢占方向反，C 否认嵌套，D 优先级与上电顺序无关。"
    },
    {
      "id": "bd-049",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "TVS",
        "防护器件"
      ],
      "question": "接口处常并一个 TVS 管（瞬态电压抑制二极管）做防护。它的工作原理是？",
      "options": [
        {
          "key": "A",
          "text": "正常时持续导通分压，出现过压时反而关断、把浪涌直接放进后级芯片"
        },
        {
          "key": "B",
          "text": "靠串联在信号线里增大电阻，把浪涌电流限制到很小而不钳位电压"
        },
        {
          "key": "C",
          "text": "正常时几乎不工作，出现过压瞬态时迅速导通把电压钳位、泄放浪涌能量"
        },
        {
          "key": "D",
          "text": "把瞬态能量储存起来再缓慢释放，全程不产生任何热量和损耗"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要**：静电、浪涌等瞬态高压可达数千伏，会瞬间击穿芯片。\n\n**怎么做到**：TVS 平时截止、不影响电路，一旦电压超过击穿值，皮秒级导通把电压钳位在安全范围并泄放能量，过后自动恢复。\n\n**类比**：像限压安全阀，压力一超就打开泄压，正常时关闭。\n\n**对应 STM32**：USB、电源入口、对外连接器常放 TVS；选型要看反向工作电压、钳位电压和功率。\n\n**易错点**：B 动作说反，C TVS 是并联钳位不是串联限流，D 浪涌能量主要变成热。"
    },
    {
      "id": "bd-050",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "MOV",
        "压敏电阻"
      ],
      "question": "MOV（压敏电阻）也是常用的浪涌防护元件，关于它的特性正确的是？",
      "options": [
        {
          "key": "A",
          "text": "它串联在主回路里限制正常工作电流，平时电阻很大、压降明显"
        },
        {
          "key": "B",
          "text": "电压超过阈值时电阻急剧变小、泄放浪涌；但多次承受大冲击会老化失效"
        },
        {
          "key": "C",
          "text": "电压越高电阻越大，靠阻断电流来防护，且无论冲击多少次都不老化"
        },
        {
          "key": "D",
          "text": "只能防护静电、不能吸收浪涌，响应速度比 TVS 快很多"
        }
      ],
      "answer": "B",
      "explanation": "**机制**：MOV 并联在电路，两端电压超过压敏电压时电阻急剧下降，把浪涌电流泄放、钳住电压；正常时电阻很高、几乎不耗电。\n\n**与 TVS 区别**：MOV 能承受较大能量、成本低，但响应慢一些、有老化问题（多次大冲击后漏电流增大、性能下降）；TVS 响应快、钳位更低。\n\n**类比**：像可反复使用的泄压阀，但每次大动作都有磨损。\n\n**对应 STM32**：电源入口常用 MOV，信号接口多用 TVS，有时两者级联。\n\n**易错点**：B 电阻特性说反，C MOV 是并联，D 它能吸收浪涌、响应通常慢于 TVS。"
    },
    {
      "id": "bd-051",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "GDT",
        "气体放电管"
      ],
      "question": "GDT（气体放电管）用密封气体间隙放电来泄放大浪涌。关于它的特点，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "它串联在信号线里面，靠增大电阻把浪涌电流限制到零值"
        },
        {
          "key": "B",
          "text": "通流容量很小、寄生电容很大，只能用于板内芯片级的精细防护"
        },
        {
          "key": "C",
          "text": "通流容量大、寄生电容小，适合前级大浪涌；放电后有续流、响应较慢"
        },
        {
          "key": "D",
          "text": "靠半导体结钳位，响应比 TVS 更快、且不会产生续流的问题"
        }
      ],
      "answer": "C",
      "explanation": "**机制**：电压高到一定程度，管内气体被击穿放电，提供低阻通路泄放很大的浪涌电流；浪涌过后若两端仍有工作电压，可能维持“续流”，需要配合其他器件关断。\n\n**特点**：通流能力大、绝缘电阻高、寄生电容小（适合高速线），但响应较慢、有续流。\n\n**类比**：像大型泄洪闸，能扛大洪水，但闸门反应慢、关闭有时滞后。\n\n**对应 STM32**：多级防护常按 GDT（前级大能量）→ MOV/电阻 → TVS（后级精细钳位）逐级配合。\n\n**易错点**：B 容量特性说反，C GDT 是气体放电非半导体结，D 它是并联泄放。"
    },
    {
      "id": "bd-052",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "二极管",
        "防反接"
      ],
      "question": "二极管最基本的特性是单向导电。利用这一特性，在电源入口串一个二极管可以实现？",
      "options": [
        {
          "key": "A",
          "text": "把交流变成双向都通，让电流在两个方向上都能自由流动"
        },
        {
          "key": "B",
          "text": "把输入电压倍压，无论正接反接都能输出两倍的稳定电压"
        },
        {
          "key": "C",
          "text": "防电源反接，正接时导通、反接时截止，避免电池装反损坏后级电路"
        },
        {
          "key": "D",
          "text": "限制最大输出电流，过流时自动熔断、相当于一次性保险丝"
        }
      ],
      "answer": "C",
      "explanation": "**特性**：二极管正向偏置（阳极电压高于阴极约 0.7V，硅管）时导通，反向偏置时截止，电流只能单向通过。\n\n**防反接原理**：电池正接时二极管导通供电；装反时二极管截止，电路不通，保护后级。\n\n**代价**：正向导通有压降和损耗，大电流场景常用理想二极管（MOS 控制）替代。\n\n**类比**：像单向旋转门，只允许一个方向通过。\n\n**对应 STM32**：板上电源入口、外设供电常见防反接二极管或 MOS 方案。\n\n**易错点**：B 二极管不能倍压，C 它正是阻止双向，D 它不熔断、可恢复。"
    },
    {
      "id": "bd-053",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "电容",
        "通交隔直"
      ],
      "question": "电容在电路里有“通交流、隔直流”的说法。其本质原因是？",
      "options": [
        {
          "key": "A",
          "text": "电容只在直流时充电，对任何的交流信号都完全阻断、无法通过"
        },
        {
          "key": "B",
          "text": "电容靠充放电工作，电压变化时才有充放电电流；稳态直流下相当于开路"
        },
        {
          "key": "C",
          "text": "电容对交流的电阻无穷大，对直流反而完全短路、电流最大"
        },
        {
          "key": "D",
          "text": "电容内部能让电荷直接穿过介质，直流也能持续导通、不产生压降"
        }
      ],
      "answer": "B",
      "explanation": "**机制**：电容两端电压变化时就充电或放电，形成电流；交流电压一直在变，所以持续有充放电电流，看似“通”；直流稳定后不再充放电，电流为零，相当于“隔”。\n\n**关键**：电荷并没有真正穿过绝缘介质，只是在两极板间进出。\n\n**类比**：像隔了一层弹性膜的水管，水来回推（交流）膜会动，单向恒压（直流）推一下就不动了。\n\n**对应 STM32**：去耦、旁路、耦合电容都利用这一特性；电容不能用来传直流。\n\n**易错点**：B 电荷不穿介质，C、D 把交直流特性说反。"
    },
    {
      "id": "bd-054",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "电感",
        "通直阻交"
      ],
      "question": "电感的特性与电容相对，常概括为“通直流、阻交流”。其本质原因是？",
      "options": [
        {
          "key": "A",
          "text": "电感靠电场来储能，稳态直流下相当于开路、完全不通电流"
        },
        {
          "key": "B",
          "text": "电感对直流的阻抗无穷大，对交流反而完全短路、其电流最大"
        },
        {
          "key": "C",
          "text": "电感只允许交流通过，对任何的直流都彻底阻断、不通电"
        },
        {
          "key": "D",
          "text": "电感产生感应电动势阻碍电流变化，直流稳态近似短路，交流下阻抗大"
        }
      ],
      "answer": "D",
      "explanation": "**机制**：电感的感应电动势总是阻碍电流变化（楞次定律）；直流稳定后电流不变、感应电动势为零，仅靠线圈很小的电阻，近似短路；交流电流一直在变，电感持续“反抗”，频率越高阻抗越大。\n\n**储能**：电感把能量存在磁场里，电容存在电场里。\n\n**类比**：像水轮有惯性，平稳水流（直流）顺畅通过，忽快忽慢（交流）时惯性阻碍变化。\n\n**对应 STM32**：开关电源靠电感储能，磁珠利用类似原理在高频呈高阻抗。\n\n**易错点**：B 交直流特性说反，C 电感靠磁场非电场，D 它通直流。"
    },
    {
      "id": "bd-055",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "PID",
        "控制理论"
      ],
      "question": "PID 控制器由比例 P、积分 I、微分 D 三部分组成。关于三个环节的作用，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "P 消除长期静差，I 看当前误差，D 负责把误差给放大"
        },
        {
          "key": "B",
          "text": "P 预判变化趋势，I 看当前误差，D 消除长期积累的静差"
        },
        {
          "key": "C",
          "text": "三个环节作用完全相同，区别只在于参数的单位不同而已"
        },
        {
          "key": "D",
          "text": "P 看当前误差，I 消除长期静差，D 预判误差趋势、抑制超调"
        }
      ],
      "answer": "D",
      "explanation": "**比例 P**：输出与当前误差成正比，误差越大调节越猛，但单用常有静差。\n\n**积分 I**：对误差随时间累积，只要有误差就一直加调节量，最终消除静差，但过强易超调振荡。\n\n**微分 D**：看误差变化速度，提前“刹车”，抑制超调、改善动态，但对噪声敏感。\n\n**类比**：P 像当下用力，I 像记住旧账，D 像预判趋势。\n\n**对应 STM32**：电机调速、温控、平衡车常用数字 PID，在定时中断里按固定周期计算。\n\n**易错点**：B、C 把三个环节作用错位，D 否认其区别。"
    },
    {
      "id": "bd-056",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "译码器",
        "数字逻辑"
      ],
      "question": "译码器（如 3-8 译码器 74HC138）把输入的二进制编码翻译成对应的输出。其典型功能是？",
      "options": [
        {
          "key": "A",
          "text": "同一时刻只有对应编码那一路输出有效，其余无效，用于片选和地址译码"
        },
        {
          "key": "B",
          "text": "把并行数据转换成串行数据，只用于通信接口的并串转换等场合"
        },
        {
          "key": "C",
          "text": "把所有输出同时置为有效，与输入编码无关，用于同时选中所有的芯片"
        },
        {
          "key": "D",
          "text": "对输入脉冲进行计数，输出累计的脉冲个数，其功能与计数器相同"
        }
      ],
      "answer": "A",
      "explanation": "**机制**：n 位输入编码对应 2^n 路输出，某一输入组合只激活其中一路，其余保持无效。\n\n**用途**：地址译码（根据高位地址选中某片存储器/外设）、片选扩展、数码管位选。\n\n**类比**：像电梯按钮，按哪个编码就只点亮对应楼层，不会全亮。\n\n**对应 STM32**：扩展多个片选、数码管动态扫描、外部存储器地址译码都用到译码器思想。\n\n**易错点**：B 输出不会全有效，C 计数是计数器的活，D 译码器不做并串转换。"
    },
    {
      "id": "bd-057",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "计数器",
        "数字逻辑"
      ],
      "question": "计数器对输入脉冲的个数进行累计。关于它的功能和应用，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "把输入编码翻译成对应输出，用于片选，其功能与译码器相同"
        },
        {
          "key": "B",
          "text": "只能计到固定值后永久锁死，不能清零、也不能循环地计数"
        },
        {
          "key": "C",
          "text": "对模拟电压连续采样，输出与脉冲个数无关的模拟电压值"
        },
        {
          "key": "D",
          "text": "每来一个脉冲计数值加一（或减一），可用于分频、计时和事件计数"
        }
      ],
      "answer": "D",
      "explanation": "**机制**：触发器级联组成，每来一个有效沿计数值变化一次；计满溢出可产生进位或清零循环。\n\n**用途**：脉冲计数、频率测量、分频（n 位计数器最高位就是 2^n 分频）、配合时钟做计时。\n\n**类比**：像里程表/跳绳计数器，每动一下数字加一。\n\n**对应 STM32**：定时器内部就是可编程计数器，输入捕获、PWM、脉冲测量都建立在计数原理上。\n\n**易错点**：B 是译码器功能，C 可清零可循环，D 计数器处理数字脉冲不采样模拟电压。"
    },
    {
      "id": "bd-058",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "浴盆曲线",
        "可靠性"
      ],
      "question": "产品失效率随时间变化的“浴盆曲线”分三个阶段。其三个阶段依次是？",
      "options": [
        {
          "key": "A",
          "text": "早期失效期（高快降）→偶然失效期（低平稳）→耗损失效期（再升高）"
        },
        {
          "key": "B",
          "text": "偶然失效期→早期失效期→耗损失效期，其失效率始终保持恒定"
        },
        {
          "key": "C",
          "text": "耗损失效期→偶然失效期→早期失效期，其失效率持续下降"
        },
        {
          "key": "D",
          "text": "早期失效期→耗损失效期→偶然失效期，其曲线呈直线上升"
        }
      ],
      "answer": "A",
      "explanation": "**早期失效期**：因制造缺陷，初期失效率较高，随次品被淘汰快速下降（可通过老化筛选提前剔除）。\n\n**偶然失效期**：失效率低且基本恒定，是产品正常服役的主要阶段。\n\n**耗损失效期**：元件老化磨损，失效率再次上升。\n\n**类比**：像人一生，婴儿期风险高、青壮年期平稳、老年期故障增多，曲线形似浴盆。\n\n**对应 STM32**：出厂前做老化测试（burn-in）就是为了跨过早期失效期，让用户拿到处于平稳期的产品。\n\n**易错点**：B、C、D 都把阶段顺序或失效率走势搞错了。"
    },
    {
      "id": "bd-059",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "热设计",
        "散热"
      ],
      "question": "功率器件发热会使结温升高、可靠性下降。常用的散热手段不包括下列哪一项？",
      "options": [
        {
          "key": "A",
          "text": "加散热片、导热垫，把热量从芯片外壳传导到更大面积散出"
        },
        {
          "key": "B",
          "text": "用风扇强迫风冷，或在高功率场景采用液冷带走热量"
        },
        {
          "key": "C",
          "text": "增加铜箔面积、多打过孔，利用 PCB 本身作为散热面"
        },
        {
          "key": "D",
          "text": "提高芯片的工作结温上限，让器件在远超额定温度下长期运行"
        }
      ],
      "answer": "D",
      "explanation": "**为什么要散热**：芯片结温超过额定值会加速老化、甚至损坏，温度每升高可靠性明显下降。\n\n**正确手段**：散热片/导热垫（传导）、风扇/液冷（对流）、PCB 铜箔和热过孔（板级散热），核心是把热尽快导走、降低结温。\n\n**类比**：给发热的发动机加散热片和风扇，而不是让它更烫。\n\n**对应 STM32**：电源、MOS 等发热器件布局要留散热空间，数据手册会给结温范围和热阻参数。\n\n**易错点**：A 是危险错误做法，额定结温不能突破，其余三项都是有效散热手段。"
    },
    {
      "id": "bd-060",
      "category": "单板硬件",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "示波器",
        "逻辑分析仪"
      ],
      "question": "调试时示波器和逻辑分析仪都能观察信号。两者最主要的区别是？",
      "options": [
        {
          "key": "A",
          "text": "示波器只看数字 0/1，逻辑分析仪只看模拟电压的波形细节"
        },
        {
          "key": "B",
          "text": "逻辑分析仪能测电压纹波，示波器只能解码数字通信协议"
        },
        {
          "key": "C",
          "text": "两者完全相同，都只能同时观察一路信号、不能解析通信协议"
        },
        {
          "key": "D",
          "text": "示波器看真实模拟波形、电压细节；逻辑分析仪看多路数字电平时序"
        }
      ],
      "answer": "D",
      "explanation": "**示波器**：采集连续模拟波形，能看电压幅值、上升沿、纹波、毛刺、噪声，通道数较少。\n\n**逻辑分析仪**：通道多，按阈值把信号判成 0/1，擅长同时看多路数字时序、总线状态并直接解码 SPI/I2C/UART 等协议。\n\n**类比**：示波器像高清相机看清细节，逻辑分析仪像同时盯很多条线的“数字状态记录员”。\n\n**对应 STM32**：查电源质量、信号边沿用示波器；查总线时序、协议握手用逻辑分析仪。\n\n**易错点**：B、D 把两者用途说反，C 否认其区别和多通道能力。"
    },
    {
      "id": "nc-001",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "整数提升",
        "隐式转换",
        "类型"
      ],
      "question": "下面代码中，`a + b` 这一步实际是按哪种类型计算的？\n```c\nuint8_t a = 200, b = 100;\nuint16_t c = a + b;\n```",
      "options": [
        {
          "key": "A",
          "text": "按 int 计算，赋值时再截断"
        },
        {
          "key": "B",
          "text": "按 unsigned 直接计算"
        },
        {
          "key": "C",
          "text": "按 uint8_t 直接计算"
        },
        {
          "key": "D",
          "text": "按 uint16_t 直接计算"
        }
      ],
      "answer": "A",
      "explanation": "**为什么需要这条规则**：CPU 的运算单元（ALU）天然按机器字长工作，32 位 MCU 上没有“8 位加法器”这种独立硬件，小于 int 的类型没法直接送进去算。\n\n**怎么做到**：C 规定，凡是秩（rank）低于 int 的整数类型（uint8_t、int8_t、char）在参与运算前，先做**整数提升**，统一提升为 int（若 int 能容纳原类型全部取值）。所以 `a + b` 先变成两个 int 相加得 300，最后赋值给 uint16_t 时才落回 16 位。\n\n**类比**：像两个小学生（8 位）要进成人考场（32 位 ALU），进门先统一发成人准考证（提升为 int），考完再按目标座位缩回去。\n\n**STM32 对应**：在 STM32（32 位）上处理 ADC 的 8/16 位采样数据、做累加平均时，中间结果其实是 int，写 `uint32_t sum += adc_val;` 不会因为 adc_val 是 16 位就溢出。\n\n**易错点**：别以为两个 uint8_t 相加会在 255 处回绕——回绕只发生在“赋值回窄类型”时，运算过程是 int，不会丢位。"
    },
    {
      "id": "nc-002",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "截断",
        "隐式转换",
        "无符号"
      ],
      "question": "把超出范围的值赋给无符号窄变量，结果是？\n```c\nuint8_t a = 300;\n```",
      "options": [
        {
          "key": "A",
          "text": "300"
        },
        {
          "key": "B",
          "text": "44"
        },
        {
          "key": "C",
          "text": "255"
        },
        {
          "key": "D",
          "text": "0"
        }
      ],
      "answer": "B",
      "explanation": "**为什么需要**：uint8_t 只有 8 位、能表示 0~255，装不下 300，硬件上高位无处存放。\n\n**怎么做到**：无符号整数转换是**模 2^N** 取余。8 位即模 256，300 mod 256 = 44，等价于只保留低 8 位（300 = 0x12C，低 8 位是 0x2C = 44）。\n\n**STM32 对应**：给 8 位寄存器字段、DMA 传输长度（若用 uint8_t）赋大值时会被静默截断，且**无符号回绕是良定义行为**，不会触发异常。\n\n**易错点**：这不是“饱和到 255”，而是绕回取模；想要钳位到 255 得自己写 `if (x > 255) x = 255;`。"
    },
    {
      "id": "nc-003",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "有符号",
        "无符号",
        "隐式转换",
        "比较"
      ],
      "question": "下面的判断结果是什么？\n```c\nuint32_t u = 10;\nint i = -20;\nif (i < u) {\n    /* 分支甲 */\n} else {\n    /* 分支乙 */\n}\n```",
      "options": [
        {
          "key": "A",
          "text": "编译报错，有符号无符号不能比较"
        },
        {
          "key": "B",
          "text": "结果不确定，取决于运行时刻"
        },
        {
          "key": "C",
          "text": "走分支甲，因为 -20 小于 10"
        },
        {
          "key": "D",
          "text": "走分支乙，i 被转成很大的无符号数"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要**：比较要求两边类型一致才能比，硬件不能直接拿一个有符号数和无符号数比大小。\n\n**怎么做到**：按**寻常算术转换**，当 int 与 unsigned int 同宽时，int 被转换为 unsigned int。-20 转成无符号是 4294967276（2^32 - 20），它远大于 10，于是 `i < u` 为假，走分支乙。\n\n**类比**：负数被重新解读成“超大正数”，就像温度计的零下刻度被当成另一种刻度上的巨大数字。\n\n**STM32 对应**：拿 `int` 状态量和 `uint32_t` 寄存器值、size_t 长度比较时极易踩坑，例如 `if (len - offset > 0)` 在 len<offset 时会变成无符号大正数。\n\n**易错点**：编译器通常只给 warning 不报 error；比较前先统一类型或显式判断 `if (i < 0 || (uint32_t)i < u)`。"
    },
    {
      "id": "nc-004",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "截断",
        "大小端",
        "赋值"
      ],
      "question": "宽变量赋值给窄变量，保留的是哪部分？\n```c\nuint16_t x = 0x1234;\nuint8_t y = x;\n```",
      "options": [
        {
          "key": "A",
          "text": "0x34"
        },
        {
          "key": "B",
          "text": "0x00"
        },
        {
          "key": "C",
          "text": "0x3412"
        },
        {
          "key": "D",
          "text": "0x12"
        }
      ],
      "answer": "A",
      "explanation": "**怎么做到**：16 位赋给 8 位，保留**低 8 位**，0x1234 的低字节是 0x34。这与大小端无关——大小端只决定多字节在内存里的排列顺序，转换规则永远是保留低位。\n\n**STM32 对应**：读 16 位 DR 后取低字节、把 16 位计数结果存进 8 位缓冲时，拿到的都是低字节。\n\n**易错点**：想取高字节要显式 `(x >> 8)`，不能靠赋值。"
    },
    {
      "id": "nc-005",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "char",
        "符号性",
        "可移植性"
      ],
      "question": "裸 `char` 到底是有符号还是无符号，由什么决定？",
      "options": [
        {
          "key": "A",
          "text": "C 标准规定它一定无符号"
        },
        {
          "key": "B",
          "text": "C 标准规定它一定有符号"
        },
        {
          "key": "C",
          "text": "由编译器和平台的实现决定"
        },
        {
          "key": "D",
          "text": "由变量的命名来决定"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要关注**：char 的符号性会影响 `char c = 0x80; if (c > 0)` 这类判断，跨平台结果可能相反。\n\n**怎么做到**：C 标准把裸 char 的符号性留给实现（implementation-defined）。x86 GCC、ARM GCC 默认 char 一般有符号；而部分 DSP、某些编译器默认无符号。\n\n**STM32 对应**：处理串口字节、协议帧时，若要做数值比较，应显式用 `uint8_t`/`int8_t`，不要依赖裸 char 的符号性，保证三端、跨编译器一致。\n\n**易错点**：`char c = 200;` 在有符号 char 上是负数，比较和扩展时会出意外。"
    },
    {
      "id": "nc-006",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "隐式转换",
        "浮点",
        "类型提升"
      ],
      "question": "下面代码输出的 c 是多少？\n```c\nint a = 5;\ndouble b = 2.0;\ndouble c = a / b;\n```",
      "options": [
        {
          "key": "A",
          "text": "3"
        },
        {
          "key": "B",
          "text": "2"
        },
        {
          "key": "C",
          "text": "2.5"
        },
        {
          "key": "D",
          "text": "2.0"
        }
      ],
      "answer": "C",
      "explanation": "**怎么做到**：int 与 double 运算时，int 被提升为 double，5.0 / 2.0 是浮点除法，得 2.5。\n\n**STM32 对应**：带 FPU 的 STM32F4 上做滤波、标度变换时，只要除数或被除数之一是浮点，就走浮点除法；否则是整数除法。\n\n**易错点**：对比下一题 `a / b` 两个都是 int 的情况，差别就在有没有触发浮点提升。"
    },
    {
      "id": "nc-007",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "整数除法",
        "截断",
        "浮点"
      ],
      "question": "下面的 c 是多少？\n```c\nint a = 5, b = 2;\ndouble c = a / b;\n```",
      "options": [
        {
          "key": "A",
          "text": "2.0"
        },
        {
          "key": "B",
          "text": "3.0"
        },
        {
          "key": "C",
          "text": "2.5"
        },
        {
          "key": "D",
          "text": "2.500000"
        }
      ],
      "answer": "A",
      "explanation": "**为什么容易错**：很多人看到左边是 double 就以为结果是 2.5。\n\n**怎么做到**：`a / b` 两边都是 int，**先做整数除法**（向零截断）得 2，然后 int 2 才转成 double 2.0。赋值目标的类型不参与右边运算的决定。\n\n**STM32 对应**：写比例、百分比 `double ratio = used / total;` 会恒为 0，正确写法是 `(double)used / total`，先强转一个操作数。\n\n**易错点**：整数除法向零截断，5/2=2、(-5)/2=-2，不四舍五入。"
    },
    {
      "id": "nc-008",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "寻常算术转换",
        "无符号",
        "隐式转换"
      ],
      "question": "当 `int` 和 `unsigned int` 出现在同一表达式中，int 操作数会被转成什么？",
      "options": [
        {
          "key": "A",
          "text": "long int 类型"
        },
        {
          "key": "B",
          "text": "保持 int 类型不变"
        },
        {
          "key": "C",
          "text": "char 类型"
        },
        {
          "key": "D",
          "text": "unsigned int"
        }
      ],
      "answer": "D",
      "explanation": "**怎么做到**：寻常算术转换的原则是“向能容纳两者、且不损失精度的公共类型靠拢”。同宽的 int 与 unsigned int，公共类型是 unsigned int，于是 int 被转换。\n\n**STM32 对应**：寄存器地址、长度多为无符号，和有符号变量混算时会整体无符号化，这是嵌入式 bug 高发区。\n\n**易错点**：转换发生在求值时，不改变内存里原变量的类型，只影响该表达式的解读。"
    },
    {
      "id": "nc-009",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "回绕",
        "无符号",
        "复合赋值"
      ],
      "question": "下面代码执行后 a 的值是？\n```c\nuint8_t a = 250;\na += 10;\n```",
      "options": [
        {
          "key": "A",
          "text": "260"
        },
        {
          "key": "B",
          "text": "4"
        },
        {
          "key": "C",
          "text": "255"
        },
        {
          "key": "D",
          "text": "10"
        }
      ],
      "answer": "B",
      "explanation": "**怎么做到**：复合赋值 `a += 10` 等价于 `a = a + 10`，运算时提升为 int 得 260，再截断回 uint8_t，260 mod 256 = 4。\n\n**STM32 对应**：环形缓冲索引、计数器用 uint8_t 累加时会自然回绕，正好可利用这一特性做 0~255 的循环下标。\n\n**易错点**：复合赋值同样包含一次隐式截断，不是“算完保留 260”。"
    },
    {
      "id": "nc-010",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "强制转换",
        "类型",
        "左值"
      ],
      "question": "对一个变量做显式强制转换，实际作用是什么？",
      "options": [
        {
          "key": "A",
          "text": "改变原变量占用的内存大小"
        },
        {
          "key": "B",
          "text": "永久改变原变量的声明类型"
        },
        {
          "key": "C",
          "text": "改变表达式值的解读，不改原变量"
        },
        {
          "key": "D",
          "text": "完全没有任何实际作用的"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要**：有时要让编译器按你想要的类型解释一个值（如整数除法转浮点、void* 还原具体类型）。\n\n**怎么做到**：强制转换是作用于**表达式**的一元运算符，生成一个指定类型的临时值，原变量的类型和存储不变。\n\n**STM32 对应**：`(uint32_t)ptr` 把指针转成整数地址、`(volatile uint32_t *)0x40020000` 把数值地址转成可解引用的寄存器指针，是访问内存映射寄存器的常见写法。\n\n**易错点**：强转不会做范围检查，把宽指针转窄、把无意义整数转指针都可能引发 HardFault。"
    },
    {
      "id": "nc-011",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "运算符优先级",
        "算术"
      ],
      "question": "下面 x 的值是？\n```c\nint x = 2 + 3 * 4;\n```",
      "options": [
        {
          "key": "A",
          "text": "14"
        },
        {
          "key": "B",
          "text": "9"
        },
        {
          "key": "C",
          "text": "20"
        },
        {
          "key": "D",
          "text": "24"
        }
      ],
      "answer": "A",
      "explanation": "**怎么做到**：`*` 优先级高于 `+`，先算 3*4=12，再算 2+12=14。\n\n**为什么需要优先级**：若没有固定优先级，同一个表达式能解析出多种结果，语言就无法确定含义；优先级本质是给运算符规定默认“分组规则”。\n\n**易错点**：不确定时加括号最稳妥，括号不影响性能（编译期就确定了分组）。"
    },
    {
      "id": "nc-012",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "运算符优先级",
        "位运算",
        "比较"
      ],
      "question": "下面的判断实际按哪种分组执行？\n```c\nif (a & b == c) {\n    /* ... */\n}\n```",
      "options": [
        {
          "key": "A",
          "text": "a & (b == c)"
        },
        {
          "key": "B",
          "text": "(a & b) == c"
        },
        {
          "key": "C",
          "text": "(a & b) & c"
        },
        {
          "key": "D",
          "text": "a & b & c"
        }
      ],
      "answer": "A",
      "explanation": "**为什么是坑**：直觉上想表达“a 与 b 按位与后再和 c 比较”，但优先级不这么排。\n\n**怎么做到**：相等运算符 `==` 的优先级**高于**按位与 `&`，所以先算 `b == c`（得到 0 或 1），再和 a 做按位与，等价于 `a & (b == c)`。\n\n**STM32 对应**：寄存器判断 `if (SR & FLAG == SET)` 是经典错误，必须写 `if ((SR & FLAG) == SET)`。\n\n**易错点**：位运算符 `& ^ |` 整体优先级都低于比较运算符，混用一律加括号。"
    },
    {
      "id": "nc-013",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "运算符优先级",
        "逻辑运算"
      ],
      "question": "下面表达式的正确分组是？\n```c\nint r = a || b && c;\n```",
      "options": [
        {
          "key": "A",
          "text": "(a && b) || c"
        },
        {
          "key": "B",
          "text": "a || (b && c)"
        },
        {
          "key": "C",
          "text": "(a || b) && c"
        },
        {
          "key": "D",
          "text": "a && b || c"
        }
      ],
      "answer": "B",
      "explanation": "**怎么做到**：`&&` 优先级高于 `||`，先算 `b && c`，再与 a 做或，等价于 `a || (b && c)`。\n\n**类比**：像“先乘除后加减”，逻辑家族里是“先 && 后 ||”。\n\n**易错点**：复杂条件建议显式加括号，既防错又提升可读性。"
    },
    {
      "id": "nc-014",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "结合性",
        "赋值"
      ],
      "question": "执行后三个变量的状态是？\n```c\nint a, b, c;\na = b = c = 5;\n```",
      "options": [
        {
          "key": "A",
          "text": "只有变量 c 被赋值为 5"
        },
        {
          "key": "B",
          "text": "三个变量都被赋值为 5"
        },
        {
          "key": "C",
          "text": "编译报错，不能连续赋值"
        },
        {
          "key": "D",
          "text": "只有变量 a 被赋值为 5"
        }
      ],
      "answer": "B",
      "explanation": "**怎么做到**：赋值运算符是**右结合**，从右往左分组：`a = (b = (c = 5))`。赋值表达式本身有值（即赋进去的值），于是 5 依次传给 c、b、a。\n\n**为什么需要结合性**：优先级解决“不同运算符谁先”，结合性解决“同级运算符往哪边归组”。\n\n**易错点**：连续赋值要求各变量已声明，且类型间会发生隐式转换。"
    },
    {
      "id": "nc-015",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "序列点",
        "未定义行为",
        "副作用"
      ],
      "question": "下面代码的行为是？\n```c\nint i = 1;\ni = i++;\n```",
      "options": [
        {
          "key": "A",
          "text": "结果确定，i 一定等于 0"
        },
        {
          "key": "B",
          "text": "结果确定，i 一定等于 2"
        },
        {
          "key": "C",
          "text": "结果确定，i 一定等于 1"
        },
        {
          "key": "D",
          "text": "属于未定义行为，结果无保证"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要序列点**：`i++` 既读 i 又有“写回 i”的副作用，而赋值 `i = ...` 也要写 i。两个副作用之间若没有**序列点**隔开，编译器无法确定先后。\n\n**怎么做到**：C 规定两个序列点之间，同一对象最多被修改一次，且只读不改；`i = i++` 违反该规则，是未定义行为（C11 起表述为序列规则，仍不可靠）。\n\n**STM32 对应**：在寄存器/变量操作里写出这类表达式，不同优化等级（-O0/-O2）结果可能不同，极难排查。\n\n**易错点**：不要在一个表达式里对同一变量既自增又赋值，拆成两条语句。"
    },
    {
      "id": "nc-016",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "求值顺序",
        "序列点",
        "函数调用"
      ],
      "question": "下面调用的输出确定吗？\n```c\nprintf(\"%d %d\", i, i++);\n```",
      "options": [
        {
          "key": "A",
          "text": "不确定，参数求值顺序未指定"
        },
        {
          "key": "B",
          "text": "编译报错，不能这样传参"
        },
        {
          "key": "C",
          "text": "确定，参数一定从左向右求值"
        },
        {
          "key": "D",
          "text": "确定，参数一定从右向左求值"
        }
      ],
      "answer": "A",
      "explanation": "**怎么做到**：函数参数的**求值顺序是未指定的**（unspecified），编译器可任意安排；其中又夹带 `i++` 副作用，结果依赖具体实现，甚至可能构成未定义行为。\n\n**澄清**：常说的“C 参数从右往左压栈”是调用约定（栈布局），不等于“表达式从右往左求值”，两回事。\n\n**STM32 对应**：不要在一次调用里对同一变量既读又自增，先算好存到临时变量再传。\n\n**易错点**：求值顺序和优先级也不同——优先级定分组，求值顺序定谁先算，后者多数情况下不保证。"
    },
    {
      "id": "nc-017",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "短路求值",
        "副作用",
        "逻辑运算"
      ],
      "question": "执行后 b 的值是？\n```c\nint a = 0, b = 5;\nif (a != 0 && (b = 10)) {\n    /* ... */\n}\n```",
      "options": [
        {
          "key": "A",
          "text": "5"
        },
        {
          "key": "B",
          "text": "0"
        },
        {
          "key": "C",
          "text": "10"
        },
        {
          "key": "D",
          "text": "15"
        }
      ],
      "answer": "A",
      "explanation": "**怎么做到**：`&&` 具备短路特性，左操作数 `a != 0` 为假时，右操作数**根本不求值**，所以 `(b = 10)` 没执行，b 保持 5。\n\n**为什么需要短路**：可安全写 `if (p != NULL && p->x > 0)`，先保证指针非空再解引用，避免空指针访问。\n\n**STM32 对应**：利用短路做“先判标志再读寄存器”的保护非常常见。\n\n**易错点**：别把带必要副作用的语句放在可能被短路的一侧。"
    },
    {
      "id": "nc-018",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "三目运算符",
        "条件表达式"
      ],
      "question": "y 的值是？\n```c\nint x = 3;\nint y = x > 0 ? 10 : 20;\n```",
      "options": [
        {
          "key": "A",
          "text": "0"
        },
        {
          "key": "B",
          "text": "10"
        },
        {
          "key": "C",
          "text": "3"
        },
        {
          "key": "D",
          "text": "20"
        }
      ],
      "answer": "B",
      "explanation": "**怎么做到**：条件运算符 `条件 ? 值甲 : 值乙`，条件为真取值甲。x>0 为真，y=10。\n\n**STM32 对应**：常用于紧凑的二选一赋值，如 `val = (ch > 127) ? ch - 128 : ch;`，替代简单 if-else。\n\n**易错点**：三目是右结合，嵌套时注意分组；可读性差时改用 if-else。"
    },
    {
      "id": "nc-019",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "运算符优先级",
        "指针",
        "自增"
      ],
      "question": "执行后 v 的值和 p 的指向是？\n```c\nint arr[3] = {1, 2, 3};\nint *p = arr;\nint v = *p++;\n```",
      "options": [
        {
          "key": "A",
          "text": "v=1，p 仍指向 arr[0]"
        },
        {
          "key": "B",
          "text": "v=1，p 指向 arr[1]"
        },
        {
          "key": "C",
          "text": "v=2，p 指向 arr[1]"
        },
        {
          "key": "D",
          "text": "v=2，p 指向 arr[2]"
        }
      ],
      "answer": "B",
      "explanation": "**怎么做到**：后置 `++` 优先级高于解引用 `*`，但后置自增返回**自增前的旧值**。所以先取 *p（arr[0]=1）赋给 v，同时 p 前进到 arr[1]。\n\n**对比记忆**：`*p++` 取当前值再移动；`*++p` 先移动再取新值；`(*p)++` 把当前指向的数据加 1。\n\n**STM32 对应**：遍历接收缓冲、字符串时 `*p++ = data;` 是极高频写法。\n\n**易错点**：分清“优先级高”和“返回旧值”两件事，别误以为 v 会拿到 2。"
    },
    {
      "id": "nc-020",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "运算符优先级",
        "结合性",
        "概念"
      ],
      "question": "关于优先级和结合性，下列说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "优先级定分组，结合性定同级归组方向"
        },
        {
          "key": "B",
          "text": "优先级决定各操作数的求值先后"
        },
        {
          "key": "C",
          "text": "结合性决定运算符的优先级高低"
        },
        {
          "key": "D",
          "text": "加括号也无法改变运算的分组"
        }
      ],
      "answer": "A",
      "explanation": "**怎么做到**：优先级决定不同运算符之间如何归组（先乘除后加减）；结合性决定同级运算符往哪边归（赋值右结合）。两者都属于**语法分组**，不决定运行时操作数的求值顺序。\n\n**STM32 对应**：理解这一点才能读懂 `*p++`、`a & b == c` 这类紧凑表达式，写出编译器能正确理解的寄存器判断。\n\n**易错点**：分组确定 ≠ 求值顺序确定，后者除 `&& || ? : ,` 等外大多不保证。"
    },
    {
      "id": "nc-021",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "环形缓冲",
        "数据结构"
      ],
      "question": "嵌入式里的环形缓冲（ring buffer）通常由什么构成？",
      "options": [
        {
          "key": "A",
          "text": "动态分配的链表节点"
        },
        {
          "key": "B",
          "text": "一个二维数组结构"
        },
        {
          "key": "C",
          "text": "固定数组加头尾两个索引"
        },
        {
          "key": "D",
          "text": "一个单独的索引变量"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要环形缓冲**：中断里数据来得快、主循环处理得慢，且突发不规律，需要一个“先存起来、按顺序取”的缓冲；还要能反复使用、不频繁 malloc。\n\n**怎么做到**：用一块固定数组当存储，`head` 指向下一个写入位、`tail` 指向下一个读取位，索引走到末尾就绕回 0，逻辑上首尾相接成环。\n\n**类比**：像环形跑道，写入和读取沿同一方向跑，到终点自动回到起点。\n\n**STM32 对应**：串口接收、DMA 回卷、CAN 报文缓存都用它，ISR 里只放数据，主循环慢慢消化。\n\n**易错点**：它是定长的，不会自动扩容，满了要定策略。"
    },
    {
      "id": "nc-022",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "环形缓冲",
        "判满判空"
      ],
      "question": "容量为 N 的数组，采用“保留一个空位”来区分空和满时，实际最多能存多少个数据？",
      "options": [
        {
          "key": "A",
          "text": "N-1 个"
        },
        {
          "key": "B",
          "text": "N 个"
        },
        {
          "key": "C",
          "text": "N+1 个"
        },
        {
          "key": "D",
          "text": "2N 个"
        }
      ],
      "answer": "A",
      "explanation": "**为什么是问题**：如果 head==tail 既可能是空也可能是满，光看两个索引无法区分。\n\n**怎么做到**：约定“写入前若下一步会撞上 tail 就判满”，于是始终留一个空位，head==tail 只表示空，N 个单元最多存 N-1 个数据。也可另加一个计数变量来用满 N 格。\n\n**STM32 对应**：设计串口缓冲长度时要预留一格，标称 64 的数组这种方案只能放 63 字节。\n\n**易错点**：判满条件是 `(head+1)%N == tail`，不是 `head == tail`。"
    },
    {
      "id": "nc-023",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "环形缓冲",
        "索引回绕"
      ],
      "question": "语句 `head = (head + 1) % SIZE;` 的作用是？",
      "options": [
        {
          "key": "A",
          "text": "把缓冲区的数据全部清零"
        },
        {
          "key": "B",
          "text": "对缓冲区进行扩容操作"
        },
        {
          "key": "C",
          "text": "索引到末尾后回到 0，形成循环"
        },
        {
          "key": "D",
          "text": "计算缓冲区的数据长度"
        }
      ],
      "answer": "C",
      "explanation": "**怎么做到**：取模运算让 head 在 0~SIZE-1 之间循环，正常时 +1，到 SIZE-1 再 +1 取模得 0，自动绕回。\n\n**STM32 对应**：这是写入/读取后推进索引的标准动作，保证下标永不越界。\n\n**易错点**：取模有除法开销，对性能敏感见下一题的位与写法。"
    },
    {
      "id": "nc-024",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "环形缓冲",
        "位运算",
        "取模优化"
      ],
      "question": "当 SIZE 是 2 的整数次幂时，`(head + 1) % SIZE` 最高效的等价写法是？",
      "options": [
        {
          "key": "A",
          "text": "(head + 1) & (SIZE - 1)"
        },
        {
          "key": "B",
          "text": "head + 1 & (SIZE)"
        },
        {
          "key": "C",
          "text": "(head + 1) & (SIZE)"
        },
        {
          "key": "D",
          "text": "(head + 1) | (SIZE - 1)"
        }
      ],
      "answer": "A",
      "explanation": "**为什么能优化**：对 2^N 取模，等价于保留低 N 位；而 SIZE-1 正好是低 N 位全 1 的掩码（如 SIZE=8，SIZE-1=0b0111）。\n\n**怎么做到**：`(head+1) & (SIZE-1)` 用一条按位与替代除法取模，无除法、单周期，MCU 上快得多。\n\n**STM32 对应**：缓冲长度取 16/32/64/128 等 2 的幂，正是为了用这个技巧。\n\n**易错点**：只有 SIZE 为 2 的幂才成立；`& SIZE` 是错的（掩码位不对）。"
    },
    {
      "id": "nc-025",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "环形缓冲",
        "长度计算"
      ],
      "question": "计算已存数据量用 `(head - tail + SIZE) % SIZE`，为什么要先加 SIZE？",
      "options": [
        {
          "key": "A",
          "text": "让计算结果变得更大一些的"
        },
        {
          "key": "B",
          "text": "对缓冲区进行清零的操作的"
        },
        {
          "key": "C",
          "text": "防 head 小于 tail 为负"
        },
        {
          "key": "D",
          "text": "提高取模运算的运行速度的"
        }
      ],
      "answer": "C",
      "explanation": "**怎么做到**：head 可能已经绕回 0、而 tail 还在高位，直接 head-tail 得负数；加上 SIZE 保证为正，再取模得到正确的间隔。\n\n**STM32 对应**：主循环判断“还有多少字节待处理”时用此式，避免无符号下负数变成大正数。\n\n**易错点**：无符号类型下负数会回绕成巨大值，加 SIZE 是标准纠偏。"
    },
    {
      "id": "nc-026",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "环形缓冲",
        "无锁",
        "并发"
      ],
      "question": "若 head 只由生产者（如 ISR）修改、tail 只由消费者（主循环）修改，单生产单消费的环形缓冲可以怎样？",
      "options": [
        {
          "key": "A",
          "text": "必须加锁，否则一定出错"
        },
        {
          "key": "B",
          "text": "无需加锁即可安全并发"
        },
        {
          "key": "C",
          "text": "不能在中断场景中使用"
        },
        {
          "key": "D",
          "text": "只能在单线程里使用"
        }
      ],
      "answer": "B",
      "explanation": "**为什么能无锁**：两个索引各自由唯一一方修改，没有“同一变量被多方同时写”的竞争；另一方只读取，配合 volatile 保证可见性即可。\n\n**怎么做到**：生产者只动 head、消费者只动 tail，数据单元在索引发布前写好，天然形成同步，这叫 SPSC（单生产者单消费者）无锁队列。\n\n**STM32 对应**：ISR 写、主循环读的串口缓冲正是 SPSC，无需关中断，实时性好。\n\n**易错点**：前提是严格单读单写；多个生产者/消费者仍需保护。"
    },
    {
      "id": "nc-027",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "环形缓冲",
        "满策略"
      ],
      "question": "缓冲区已满又有新数据到来时，合理的处理方式是？",
      "options": [
        {
          "key": "A",
          "text": "直接让整个系统进行复位的"
        },
        {
          "key": "B",
          "text": "丢弃新数据或覆盖旧数据，按设计取舍"
        },
        {
          "key": "C",
          "text": "缓冲区会自动扩容来容纳的"
        },
        {
          "key": "D",
          "text": "无限期地死等空位出现的"
        }
      ],
      "answer": "B",
      "explanation": "**为什么要定策略**：定长缓冲必然会满，满了之后的行为必须明确，否则数据要么丢失无感知，要么卡死。\n\n**怎么做到**：常见两种——丢弃最新数据（保旧，适合不能打断的流）或覆盖最旧数据（保新，适合实时采样只关心最新值），并可计一个溢出计数便于排查。\n\n**STM32 对应**：传感器实时采样常用覆盖模式，命令帧接收则倾向丢新并报错。\n\n**易错点**：裸机里没有“自动扩容”，malloc 在 ISR 中也不安全。"
    },
    {
      "id": "nc-028",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "环形缓冲",
        "写入顺序"
      ],
      "question": "写入时先 `buf[head] = data;` 再推进 head，为什么顺序不能反？",
      "options": [
        {
          "key": "A",
          "text": "顺序是无所谓，结果都一样的"
        },
        {
          "key": "B",
          "text": "head 推进后可能被读到，先备数据"
        },
        {
          "key": "C",
          "text": "应该先推进 head 再写数据的"
        },
        {
          "key": "D",
          "text": "这两步必须要同时完成才行的"
        }
      ],
      "answer": "B",
      "explanation": "**怎么做到**：head 是“数据已就绪”的发布信号。先把数据写进格子，再推进 head，消费者看到 head 变化时数据必然已写好；若先推进 head，消费者可能抢先读到未初始化的旧值。\n\n**STM32 对应**：这是无锁队列里“先写负载、后发信号”的内存序思想，和 DMA 先搬数据再置完成标志同理。\n\n**易错点**：依赖此顺序时索引要加 volatile，避免编译器重排或缓存。"
    },
    {
      "id": "nc-029",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "环形缓冲",
        "volatile",
        "共享"
      ],
      "question": "head、tail 在中断和主循环之间共享，索引变量应如何声明？",
      "options": [
        {
          "key": "A",
          "text": "不需要关键字来修饰的"
        },
        {
          "key": "B",
          "text": "用 const 关键字"
        },
        {
          "key": "C",
          "text": "volatile 关键字"
        },
        {
          "key": "D",
          "text": "static const 修饰"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要**：一方在 ISR 里改索引，另一方在主循环轮询，编译器若把索引缓存到寄存器或优化掉重复读取，主循环就看不到更新。\n\n**怎么做到**：volatile 强制每次从内存真实加载、禁止激进重排，保证跨上下文可见性。\n\n**STM32 对应**：`static volatile uint16_t rx_head, rx_tail;` 是环形缓冲索引的标准写法。\n\n**易错点**：volatile 保证可见性不保证原子性；好在 32 位 MCU 上对齐的 uint32_t 读写本身是原子的。"
    },
    {
      "id": "nc-030",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "环形缓冲",
        "应用场景"
      ],
      "question": "环形缓冲最典型的应用场景是？",
      "options": [
        {
          "key": "A",
          "text": "用于对数据进行排序和查找操作"
        },
        {
          "key": "B",
          "text": "用于中断收数据与主循环处理速率匹配"
        },
        {
          "key": "C",
          "text": "用于海量数据的长期持久化存储"
        },
        {
          "key": "D",
          "text": "用于高精度的浮点数值计算的"
        }
      ],
      "answer": "B",
      "explanation": "**为什么是它**：它解决“生产和消费速度不一致、突发到达”的问题，用定长内存平滑两边节奏，且中断安全、可预测。\n\n**STM32 对应**：UART/SPI/CAN 接收、音频采样、日志输出等几乎所有跨上下文数据流都以环形缓冲做中间层。\n\n**易错点**：它不负责持久化和排序，定位是临时的、有序的速率匹配器。"
    },
    {
      "id": "nc-031",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "状态机",
        "编程思想"
      ],
      "question": "状态机（state machine）主要用来解决什么问题？",
      "options": [
        {
          "key": "A",
          "text": "加速系统的浮点运算速度"
        },
        {
          "key": "B",
          "text": "实现网络层的通信"
        },
        {
          "key": "C",
          "text": "存储大量的采样数据"
        },
        {
          "key": "D",
          "text": "处理随状态变化的复杂事件逻辑"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要状态机**：很多嵌入式流程（协议交互、按键、电机启停）是“在不同阶段，同一个输入要做不同反应”，用普通顺序流程写不清。\n\n**怎么做到**：把系统抽象成有限个**状态**，在某状态下收到**事件**就执行动作并**转移**到新状态，逻辑被显式建模，每条路径都可枚举。\n\n**类比**：像电梯——同样是“按楼层键”，停着和运行中反应不同，电梯内部就是一个状态机。\n\n**STM32 对应**：AT 指令解析、串口协议、充电管理、任务调度骨架都用状态机组织，比堆标志位清晰。\n\n**易错点**：状态机要覆盖“意外事件”的处理，否则异常输入会让状态卡死。"
    },
    {
      "id": "nc-032",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "状态机",
        "三要素"
      ],
      "question": "下列哪一项**不属于**有限状态机的基本要素？",
      "options": [
        {
          "key": "A",
          "text": "到来的输入事件"
        },
        {
          "key": "B",
          "text": "当前所处的状态"
        },
        {
          "key": "C",
          "text": "状态之间的转移"
        },
        {
          "key": "D",
          "text": "浮点运算的精度"
        }
      ],
      "answer": "D",
      "explanation": "**怎么做到**：状态机三要素是**当前状态、输入事件、状态转移（含动作）**。它描述的是控制流逻辑，与浮点精度无关。\n\n**STM32 对应**：写状态机先列出全部状态和“状态×事件”的转移表，再填代码，避免漏掉组合。\n\n**易错点**：动作（做什么）和转移（去哪）要分开考虑，别混为一谈。"
    },
    {
      "id": "nc-033",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "状态机",
        "switch",
        "实现"
      ],
      "question": "用 switch-case 按状态分支实现状态机，其特点是？",
      "options": [
        {
          "key": "A",
          "text": "完全不支持状态转移"
        },
        {
          "key": "B",
          "text": "状态一多就无法继续编写"
        },
        {
          "key": "C",
          "text": "必须搭配 goto 才能运行"
        },
        {
          "key": "D",
          "text": "状态较少时直观且容易上手"
        }
      ],
      "answer": "D",
      "explanation": "**怎么做到**：每个 case 对应一个状态，内部根据事件改 state 变量，结构直观、调试方便。\n\n**局限**：状态和事件多了，单个 switch 会很长、逻辑分散，新增状态要改主干。\n\n**STM32 对应**：初学和中小规模协议首选 switch 状态机，简单可靠。\n\n**易错点**：记得每个 case 处理完要 break，避免穿透到下个状态。"
    },
    {
      "id": "nc-034",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "状态机",
        "函数指针",
        "转移表"
      ],
      "question": "用函数指针组成的转移表替代长 switch，主要好处是？",
      "options": [
        {
          "key": "A",
          "text": "增删状态只改表，符合开闭原则"
        },
        {
          "key": "B",
          "text": "占用更多 RAM 且无法优化"
        },
        {
          "key": "C",
          "text": "运行速度一定更慢"
        },
        {
          "key": "D",
          "text": "处理函数无法传递参数"
        }
      ],
      "answer": "A",
      "explanation": "**为什么需要转移表**：状态很多时，switch 主干反复修改易错；表驱动把“状态→处理函数”的映射变成数据。\n\n**怎么做到**：定义函数指针数组，下标即状态，`table[state](evt)` 直接分派；新增状态加一个函数、表里加一项，不动分派逻辑（开闭原则）。\n\n**STM32 对应**：命令分发、协议帧处理常用表驱动，配合 const 放 Flash。\n\n**易错点**：表项顺序必须和状态枚举严格对应，错位会调错函数。"
    },
    {
      "id": "nc-035",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "状态机",
        "标志位",
        "对比"
      ],
      "question": "复杂流程为什么不建议用一堆标志位（flag）拼装，而倾向状态机？",
      "options": [
        {
          "key": "A",
          "text": "用状态机能够更节省内存的"
        },
        {
          "key": "B",
          "text": "标志位在 C 中是不能使用的"
        },
        {
          "key": "C",
          "text": "这两者之间没有任何区别的"
        },
        {
          "key": "D",
          "text": "标志位组合爆炸，状态机路径清晰"
        }
      ],
      "answer": "D",
      "explanation": "**为什么标志位会失控**：n 个标志位有 2^n 种组合，很多组合非法或互相矛盾，难以判断当前到底处于哪个阶段。\n\n**怎么做到**：状态机用单一 state 变量保证“同一时刻只在一个合法状态”，非法组合在结构上就不存在。\n\n**STM32 对应**：当发现 if 里要同时判断三四个 flag 时，就该重构为状态机。\n\n**易错点**：状态机内仍可保留少量标志，但主控制流应由状态主导。"
    },
    {
      "id": "nc-036",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "typedef",
        "函数指针",
        "回调"
      ],
      "question": "`typedef void (*handler_t)(int event);` 这行的作用是？",
      "options": [
        {
          "key": "A",
          "text": "在堆上分配一块内存空间"
        },
        {
          "key": "B",
          "text": "定义一个具体的函数变量"
        },
        {
          "key": "C",
          "text": "声明一个中断向量表的"
        },
        {
          "key": "D",
          "text": "给函数指针起别名，简化声明"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要**：函数指针原始声明 `void (*p)(int)` 语法绕，多处使用易写错。\n\n**怎么做到**：typedef 把这一整类函数指针命名为 `handler_t`，之后直接 `handler_t cb;` 即可，可读性大幅提升。\n\n**STM32 对应**：HAL 回调、驱动注册几乎都用 typedef 定义函数指针类型，是分层解耦的基础。\n\n**易错点**：typedef 只创建类型别名，不产生任何变量或代码。"
    },
    {
      "id": "nc-037",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "const",
        "转移表",
        "Flash"
      ],
      "question": "转移表常声明为 `static const handler_t table[]`，加 const 的主要目的是？",
      "options": [
        {
          "key": "A",
          "text": "满足 C 语法的强制要求"
        },
        {
          "key": "B",
          "text": "使指针不能被解引用的"
        },
        {
          "key": "C",
          "text": "放 Flash，省 RAM 防改"
        },
        {
          "key": "D",
          "text": "让函数的调用运行更快一些"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要**：函数指针表内容固定、运行期不变，而 MCU 的 RAM 通常比 Flash 紧张。\n\n**怎么做到**：const 让编译器把表放进只读段（.rodata，落在 Flash），不占 RAM，且意外写入会被编译器拦截。\n\n**STM32 对应**：所有固定的查找表、字符串、分派表都应 const 化，把宝贵 SRAM 留给运行数据。\n\n**易错点**：const 表指向的函数本身当然仍在 Flash，调用机制不变。"
    },
    {
      "id": "nc-038",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "状态机",
        "应用场景",
        "按键"
      ],
      "question": "按键消抖、协议解析这类任务为什么特别适合用状态机？",
      "options": [
        {
          "key": "A",
          "text": "中断无法处理按键输入的"
        },
        {
          "key": "B",
          "text": "状态机本身能自动消除抖动"
        },
        {
          "key": "C",
          "text": "事件分步到达，状态机天然契合"
        },
        {
          "key": "D",
          "text": "状态机执行速度更快些"
        }
      ],
      "answer": "C",
      "explanation": "**为什么契合**：这些流程的信号不是一次到位，而是“按下→等待→确认”“收到帧头→长度→数据→校验”分步到达，每步都依赖前一步。\n\n**怎么做到**：用状态记录“走到哪一步”，每来一个事件推进一步，超时还能回退，逻辑清晰且容错。\n\n**STM32 对应**：定时器周期扫描按键状态机、串口字节流驱动协议状态机是两大经典用法。\n\n**易错点**：消抖靠的是“延时再确认”，状态机只是组织方式，本身不产生延时。"
    },
    {
      "id": "nc-039",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "回调",
        "空指针",
        "防御"
      ],
      "question": "调用回调前先判断 `if (cb != NULL)`，主要是为了？",
      "options": [
        {
          "key": "A",
          "text": "用来满足 C 语法规定"
        },
        {
          "key": "B",
          "text": "防空指针进 HardFault"
        },
        {
          "key": "C",
          "text": "用来节省栈空间占用"
        },
        {
          "key": "D",
          "text": "用来提高函数执行速度"
        }
      ],
      "answer": "B",
      "explanation": "**为什么需要**：回调可能未被注册（保持 NULL），直接 `cb()` 等于跳到地址 0 执行，触发异常或 HardFault。\n\n**怎么做到**：调用前判空，未注册时走默认分支或忽略，保证健壮。\n\n**STM32 对应**：驱动里可选回调（如某些事件没挂处理函数）都要这样防御。\n\n**易错点**：判空只防 NULL，不防野指针；指针来源仍要可靠。"
    },
    {
      "id": "nc-040",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "层次状态机",
        "复用",
        "进阶"
      ],
      "question": "层次状态机（HSM）相比扁平状态机，主要解决什么问题？",
      "options": [
        {
          "key": "A",
          "text": "网络传输的延迟问题"
        },
        {
          "key": "B",
          "text": "浮点精度不足的问题"
        },
        {
          "key": "C",
          "text": "内存容量不足的问题"
        },
        {
          "key": "D",
          "text": "状态多且有公共行为时的复用"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要层次**：扁平状态机里多个状态若有相同动作（如都要响应“停止”），得重复写。\n\n**怎么做到**：HSM 引入状态的父子嵌套，子状态没处理的事件向上交给父状态，公共行为只写一次，类似面向对象的继承。\n\n**STM32 对应**：复杂设备（多功能仪表、复杂协议栈）用 HSM 减少重复，简单场景扁平状态机即可。\n\n**易错点**：事件沿层级向上传递的顺序要明确，否则行为难预测。"
    },
    {
      "id": "nc-041",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "内存池",
        "malloc",
        "确定性"
      ],
      "question": "长期上电的嵌入式设备，为什么常改用固定内存池而不是反复 malloc/free？",
      "options": [
        {
          "key": "A",
          "text": "避免碎片，且分配耗时可预测"
        },
        {
          "key": "B",
          "text": "裸机环境不能使用 malloc"
        },
        {
          "key": "C",
          "text": "内存池占用的总内存更少"
        },
        {
          "key": "D",
          "text": "内存池更慢但更安全"
        }
      ],
      "answer": "A",
      "explanation": "**为什么需要**：malloc 反复分配、释放不同大小的块，会把堆切成许多零散空洞（碎片），且分配耗时不固定，实时系统无法接受。\n\n**怎么做到**：内存池预先分配好若干**等长块**，分配只是取一个空闲块、释放只是归还，时间恒定（O(1)），也不会产生碎片。\n\n**STM32 对应**：通信报文缓冲、事件节点等大小固定的对象，用内存池最稳妥。\n\n**易错点**：内存池的块大小要按最大对象设计，可能有少量浪费，换来的是确定性。"
    },
    {
      "id": "nc-042",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "内存池",
        "空闲链表",
        "实现"
      ],
      "question": "固定块内存池通常如何跟踪哪些块空闲？",
      "options": [
        {
          "key": "A",
          "text": "依赖操作系统来管理"
        },
        {
          "key": "B",
          "text": "把空闲块用链表串起来"
        },
        {
          "key": "C",
          "text": "用一个排序数组记录"
        },
        {
          "key": "D",
          "text": "每次都重新扫描内存"
        }
      ],
      "answer": "B",
      "explanation": "**怎么做到**：初始化时把所有空闲块的首地址（或块内预留指针）串成空闲链表；分配从表头摘一个，释放再挂回表头，无需额外大数组。\n\n**STM32 对应**：不依赖 OS 也能实现，是裸机驱动里常见的轻量方案。\n\n**易错点**：块要足够大，能放下链表指针，否则会越界。"
    },
    {
      "id": "nc-043",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "临界区",
        "共享资源"
      ],
      "question": "所谓“临界区”（critical section）指的是什么？",
      "options": [
        {
          "key": "A",
          "text": "中断向量表的入口地址"
        },
        {
          "key": "B",
          "text": "访问共享资源、不可打断的代码"
        },
        {
          "key": "C",
          "text": "内存中的一块特殊区域"
        },
        {
          "key": "D",
          "text": "堆栈里的一段存储空间"
        }
      ],
      "answer": "B",
      "explanation": "**为什么需要**：主循环和中断若同时访问同一变量/外设，中间被打断会读到半更新状态，数据就错了。\n\n**怎么做到**：把操作共享资源的那几行保护成临界区，执行期间禁止并发访问，出来后再放开。\n\n**STM32 对应**：更新多字节共享变量、操作共享外设寄存器时需要保护。\n\n**易错点**：临界区只包含必要操作，越短越好。"
    },
    {
      "id": "nc-044",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "临界区",
        "关中断",
        "裸机"
      ],
      "question": "裸机（无 OS）环境下，进入临界区最常用的手段是？",
      "options": [
        {
          "key": "A",
          "text": "插入延时等待"
        },
        {
          "key": "B",
          "text": "关闭中断，操作完再恢复"
        },
        {
          "key": "C",
          "text": "创建一个互斥锁"
        },
        {
          "key": "D",
          "text": "调用 mutex 上锁"
        }
      ],
      "answer": "B",
      "explanation": "**怎么做到**：裸机没有调度器和锁，唯一能阻止并发的就是屏蔽中断，进入前保存并关中断，离开后恢复原状态（用 CMSIS 的 `__disable_irq()`/`__enable_irq()` 或 PRIMASK）。\n\n**STM32 对应**：CMSIS 提供 `__get_PRIMASK()`/`__disable_irq()` 成对使用，避免无脑开中断破坏嵌套状态。\n\n**易错点**：要“恢复”而非简单开中断，否则在已关中断的嵌套里会误开。"
    },
    {
      "id": "nc-045",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "临界区",
        "中断延迟",
        "实时性"
      ],
      "question": "临界区为什么要尽量短？关中断时间过长会带来什么？",
      "options": [
        {
          "key": "A",
          "text": "直接损坏内存数据"
        },
        {
          "key": "B",
          "text": "降低 CPU 主频"
        },
        {
          "key": "C",
          "text": "增加系统功耗"
        },
        {
          "key": "D",
          "text": "增加中断延迟，影响实时性"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要关注**：关中断期间所有中断都得排队等，高优先级紧急事件（如电机保护、通信字节）响应被推迟。\n\n**怎么做到**：只把真正访问共享资源的指令放进去，耗时计算移到临界区外。\n\n**STM32 对应**：中断延迟是实时系统的硬指标，关中断窗口要可预估、尽量小。\n\n**易错点**：临界区内不要调用函数、循环或等待，避免窗口失控。"
    },
    {
      "id": "nc-046",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "原子操作",
        "概念"
      ],
      "question": "“原子操作”中的“原子”强调的是什么？",
      "options": [
        {
          "key": "A",
          "text": "操作只能读不能写"
        },
        {
          "key": "B",
          "text": "不可分割，要么全做要么不做"
        },
        {
          "key": "C",
          "text": "用原子这个关键字实现"
        },
        {
          "key": "D",
          "text": "它一定是最快的操作"
        }
      ],
      "answer": "B",
      "explanation": "**为什么需要**：共享变量的修改若能在中间被打断，其他上下文会看到中间态；原子操作保证不存在这种中间态。\n\n**怎么做到**：要么靠单条不可分割的硬件指令，要么靠关中断把多步包成一个整体。\n\n**STM32 对应**：Cortex-M 提供 LDREX/STREX 等指令支持原子更新，简单标志用关中断即可。\n\n**易错点**：原子性只针对“操作不可分割”，不自动保证可见性和顺序。"
    },
    {
      "id": "nc-047",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "原子操作",
        "总线",
        "对齐"
      ],
      "question": "在 STM32 上，对齐的 `uint32_t` 单条读取或写入为什么天然是原子的？",
      "options": [
        {
          "key": "A",
          "text": "因为声明了 volatile"
        },
        {
          "key": "B",
          "text": "硬件自动加了一把互斥锁"
        },
        {
          "key": "C",
          "text": "单条指令一次完成，中间无打断"
        },
        {
          "key": "D",
          "text": "编译器默认就关闭了中断"
        }
      ],
      "answer": "C",
      "explanation": "**怎么做到**：对齐的 32 位访问对应一条总线传输，AHB/APB 一次搬完 4 字节，中断只能在指令边界发生，插不进一次传输内部。\n\n**前提**：必须**自然对齐**；非对齐访问可能拆成多次传输，就不再保证原子。\n\n**STM32 对应**：共享的对齐 32 位标志可直接读写，无需额外保护。\n\n**易错点**：这只对单次读写成立，`a = a + 1` 这种读改写仍非原子。"
    },
    {
      "id": "nc-048",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "读改写",
        "原子操作",
        "寄存器"
      ],
      "question": "对寄存器做 `REG |= MASK;` 为什么不是原子操作？",
      "options": [
        {
          "key": "A",
          "text": "因为按位或运算速度太慢"
        },
        {
          "key": "B",
          "text": "因为使用了指针来访问"
        },
        {
          "key": "C",
          "text": "缺少 volatile 修饰"
        },
        {
          "key": "D",
          "text": "读改写三步，中间可被打断"
        }
      ],
      "answer": "D",
      "explanation": "**怎么做到**：`|=` 实际是三条动作——先读出 REG，在 ALU 里改，再写回；若中断在这之间也改同一寄存器，中断的修改会被主流程写回时覆盖。\n\n**STM32 对应**：主循环和 ISR 操作同一寄存器不同位时要警惕，必要时关中断包住读改写。\n\n**易错点**：位带操作、单条位指令正是为把这种读改写压缩成原子而设计。"
    },
    {
      "id": "nc-049",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "volatile",
        "原子操作",
        "对比"
      ],
      "question": "volatile 和原子性之间的关系，正确的是？",
      "options": [
        {
          "key": "A",
          "text": "原子性靠 volatile 保证"
        },
        {
          "key": "B",
          "text": "两者完全等价，可以互相替换"
        },
        {
          "key": "C",
          "text": "volatile 保可见性，不保证原子"
        },
        {
          "key": "D",
          "text": "volatile 比原子更强大"
        }
      ],
      "answer": "C",
      "explanation": "**怎么做到**：volatile 只阻止编译器优化、保证每次真实访问内存（可见性），它不限制访问能否被拆分或打断；原子性要靠硬件指令或关中断。\n\n**STM32 对应**：共享计数器常需 `volatile`（可见）+ 关中断更新（原子），两者各司其职。\n\n**易错点**：以为加了 volatile 就线程安全，是常见误区。"
    },
    {
      "id": "nc-050",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "内存碎片",
        "malloc",
        "危害"
      ],
      "question": "内存“碎片”最直接的危害是？",
      "options": [
        {
          "key": "A",
          "text": "会出现内存泄漏"
        },
        {
          "key": "B",
          "text": "CPU 运行速度变慢"
        },
        {
          "key": "C",
          "text": "已有的数据会被损坏"
        },
        {
          "key": "D",
          "text": "空闲够却无连续块，分配失败"
        }
      ],
      "answer": "D",
      "explanation": "**为什么会碎片**：频繁分配释放后，空闲内存被分割成不连续的小块，单块都不大；即使空闲总和足够，也拼不出一块连续大空间。\n\n**STM32 对应**：这正是嵌入式避免随意 malloc、改用内存池的核心原因。\n\n**易错点**：碎片和泄漏不同——泄漏是内存丢了找不回，碎片是内存在但用不上。"
    },
    {
      "id": "nc-091",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "数组传参",
        "退化",
        "指针"
      ],
      "question": "数组作为函数参数传进去后，函数内 `sizeof(形参)` 得到什么？",
      "options": [
        {
          "key": "A",
          "text": "指针大小，数组已退化为指针"
        },
        {
          "key": "B",
          "text": "首元素的字节大小"
        },
        {
          "key": "C",
          "text": "数组的元素个数"
        },
        {
          "key": "D",
          "text": "整个数组的字节大小"
        }
      ],
      "answer": "A",
      "explanation": "**为什么**：数组不能整体按值传参，C 规定数组名在大多数表达式（尤其函数参数）里自动退化为指向首元素的指针，所以形参其实是个指针。\n\n**怎么做到**：函数收到的只是地址，`sizeof` 量的是指针本身（32 位上 4 字节），拿不到原数组长度，因此常要额外传一个长度参数。\n\n**类比**：像只把货架位置告诉对方，而不是把整排货架搬过去；对方自然不知道这排有多长，得你另说。\n\n**STM32 对应**：驱动初始化常写 `init(uint8_t *buf, size_t len)`，不能在函数里靠 sizeof 求缓冲长度，否则长度算错。\n\n**易错点**：在定义数组的同一作用域里 sizeof 数组是总大小，一旦传进函数就只剩指针大小，两处结果不同。"
    },
    {
      "id": "nc-092",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "数组指针",
        "指针数组",
        "声明"
      ],
      "question": "`int (*p)[4];` 这个声明的含义是？",
      "options": [
        {
          "key": "A",
          "text": "指向含四个整数的数组"
        },
        {
          "key": "B",
          "text": "存放四个指针的数组"
        },
        {
          "key": "C",
          "text": "指向整数的四个指针"
        },
        {
          "key": "D",
          "text": "四个整数组成的数组"
        }
      ],
      "answer": "A",
      "explanation": "**为什么容易混**：括号改变了 `*` 和 `[]` 的结合顺序。`(*p)` 先说明 p 是指针，`[4]` 说明它指向一个含 4 个 int 的数组，即数组指针。\n\n**对比**：`int *p[4]` 没有括号，`[]` 优先，p 是数组，里面装 4 个 int 指针，即指针数组。\n\n**类比**：数组指针是“指向一整排柜子的指示牌”，指针数组是“一块板上钉了四个指示牌”。\n\n**STM32 对应**：遍历二维数组、按行处理时，用数组指针 `int (*row)[4]` 接收，步进正好跨过一整行。\n\n**易错点**：记口诀“括号里有星是指针，无括号是数组”；两者 sizeof、步进方式完全不同。"
    },
    {
      "id": "nc-093",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "二维数组",
        "内存",
        "数组"
      ],
      "question": "`int a[3][4];` 在内存里是如何排列的？",
      "options": [
        {
          "key": "A",
          "text": "连续存放，按行优先排列"
        },
        {
          "key": "B",
          "text": "分散存放，每行独立分配"
        },
        {
          "key": "C",
          "text": "连续存放，按列优先排列"
        },
        {
          "key": "D",
          "text": "不连续，靠指针来链接"
        }
      ],
      "answer": "A",
      "explanation": "**为什么**：静态二维数组本质是“数组的数组”，整块在编译期分配，12 个元素连续存放，C 采用行优先，先排满第 0 行 4 个，再排第 1 行。\n\n**怎么做到**：`a[i][j]` 等价于 `*(*(a+i)+j)`，地址 = 基址 + (i*4+j)*sizeof(int)，没有额外的指针数组。\n\n**类比**：像三排座位连成一片，按排依次坐满，而不是每排各自找地方。\n\n**STM32 对应**：DMA 把二维数组当一维连续块传输即可；矩阵采样、图像像素行优先存储都基于此布局。\n\n**易错点**：它和“指针数组模拟的二维”不同，后者各行可分散；静态二维是连续的，且是行优先不是列优先。"
    },
    {
      "id": "nc-094",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "野指针",
        "指针陷阱",
        "未初始化"
      ],
      "question": "未初始化就定义 `int *p;`，这种指针叫什么、风险是？",
      "options": [
        {
          "key": "A",
          "text": "空指针，指向零地址"
        },
        {
          "key": "B",
          "text": "野指针，指向随机地址"
        },
        {
          "key": "C",
          "text": "常量指针，不能修改"
        },
        {
          "key": "D",
          "text": "悬空指针，已被释放"
        }
      ],
      "answer": "B",
      "explanation": "**为什么危险**：局部指针变量不会自动清零，里面是栈上残留的随机地址，解引用等于随机读写一块内存，可能踩坏数据或直接 HardFault。\n\n**怎么做到**：定义指针时立即初始化为合法地址或 `NULL`，用之前判空，从根上消除野指针。\n\n**类比**：像拿到一张写着乱码地址的纸条，照着走会走到随机的地方，而不是没人的安全空地。\n\n**STM32 对应**：驱动里指针、结构体句柄必须先初始化再用；HardFault 很多时候就是野/非法指针解引用造成的。\n\n**易错点**：野指针不等于空指针（NULL 是确定的 0，解引用会立即 fault 易定位）；野指针是随机值，更隐蔽。"
    },
    {
      "id": "nc-095",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "悬空指针",
        "free",
        "指针陷阱"
      ],
      "question": "`free(p)` 之后没有置空，这个 p 变成什么？",
      "options": [
        {
          "key": "A",
          "text": "常量指针，只读"
        },
        {
          "key": "B",
          "text": "空指针，会自动置零"
        },
        {
          "key": "C",
          "text": "悬空指针，指向回收内存"
        },
        {
          "key": "D",
          "text": "野指针，从未初始化"
        }
      ],
      "answer": "C",
      "explanation": "**为什么危险**：free 只把内存归还堆，并不会改 p 的值，p 仍指向那块已被回收、可能已被别人重新分配的内存，再用就是 use-after-free。\n\n**怎么做到**：free 后立刻 `p = NULL;`，之后误访问会落到空指针、易暴露，而不是悄悄破坏新数据。\n\n**类比**：像退租后钥匙还在你手里，房子可能已租给别人，再开门进去就会撞到新住户。\n\n**STM32 对应**：裸机内存池释放后同样要把句柄置空；长时间运行的设备，use-after-free 是最难查的偶发崩溃源。\n\n**易错点**：free 不会自动置空指针；它和从未初始化的野指针区别在于“曾经有效过”。"
    },
    {
      "id": "nc-096",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "指针运算",
        "指针",
        "类型"
      ],
      "question": "`int *p;` 执行 `p + 1`，实际地址移动几个字节？",
      "options": [
        {
          "key": "A",
          "text": "地址不发生移动"
        },
        {
          "key": "B",
          "text": "移动一个 int 的宽度"
        },
        {
          "key": "C",
          "text": "固定移动两个字节"
        },
        {
          "key": "D",
          "text": "固定移动一个字节"
        }
      ],
      "answer": "B",
      "explanation": "**为什么**：指针加减是按“指向元素”为单位，而不是按字节，这样 `p+1` 才能指向下一个同类型元素。\n\n**怎么做到**：编译器把 `p+n` 实现为地址 `p + n*sizeof(*p)`，int 指针 +1 移动 4 字节，char 指针 +1 才移动 1 字节。\n\n**类比**：指针步进像按“每件货物的尺寸”前进，而不是固定走 1 厘米，才能正好落到下一件。\n\n**STM32 对应**：遍历寄存器数组、采样缓冲时用 `p++` 自动按元素宽度跨；强转成 `(uint8_t*)` 后步进才变成 1 字节。\n\n**易错点**：移动字节数取决于指针类型，不是固定 1；同地址用不同类型指针，`+1` 结果不同。"
    },
    {
      "id": "nc-097",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "void指针",
        "指针",
        "类型"
      ],
      "question": "为什么 `void *p; *p;` 不能直接解引用？",
      "options": [
        {
          "key": "A",
          "text": "它只能写不能读"
        },
        {
          "key": "B",
          "text": "它恒为空指针"
        },
        {
          "key": "C",
          "text": "不知道指向类型和宽度"
        },
        {
          "key": "D",
          "text": "先 free 才能用"
        }
      ],
      "answer": "C",
      "explanation": "**为什么**：解引用要知道读几个字节、按什么类型解释，而 void 是“无类型”，编译器无法确定宽度，所以禁止解引用和指针运算。\n\n**怎么做到**：void* 只用来保存/传递地址，使用前先强转成具体类型，如 `((int*)p)[0]`，再解引用。\n\n**类比**：像一个没贴标签的箱子，搬运没问题，但要打开取东西，得先知道里面是什么、取多少。\n\n**STM32 对应**：malloc 返回 void* 要赋给具体指针；回调里传 `void *user_data`，用时再转回实例结构体，实现通用接口。\n\n**易错点**：void* 可以和任意指针互转、不代表空，也不需要 free；限制只是不能直接解引用/运算。"
    },
    {
      "id": "nc-098",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "restrict",
        "指针别名",
        "优化"
      ],
      "question": "指针加 `restrict` 关键字，是向编译器承诺什么？",
      "options": [
        {
          "key": "A",
          "text": "指针的值不会改变"
        },
        {
          "key": "B",
          "text": "它指向只读的数据"
        },
        {
          "key": "C",
          "text": "它是访问该数据唯一途径"
        },
        {
          "key": "D",
          "text": "它自动按字对齐"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要**：若两块内存可能指向同一数据（别名），编译器不敢重排/合并访问，怕另一个指针看到中间结果；restrict 承诺无别名，放开优化。\n\n**怎么做到**：你保证在该指针生命周期内，所指对象只能通过它（及基于它的指针）访问，编译器据此做更激进的寄存器缓存和指令调度。\n\n**类比**：像声明“这份文件只有我这一个入口能改”，管理者才放心批量安排，不必反复核对别人有没有同时改。\n\n**STM32 对应**：memcpy、DMA 缓冲、高性能数据处理函数常用 restrict，向量化/循环优化效果明显；但承诺不成立会出难查 bug。\n\n**易错点**：它不保证指针不变、不表示只读或对齐，纯粹是“无别名”的契约，违反契约标准不报错但结果可能错。"
    },
    {
      "id": "nc-099",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "字符串常量",
        "内存",
        "指针"
      ],
      "question": "`char *s = \"abc\"; s[0] = 'x';` 运行时会怎样？",
      "options": [
        {
          "key": "A",
          "text": "字符串会自动变长"
        },
        {
          "key": "B",
          "text": "正常改成 x，无问题"
        },
        {
          "key": "C",
          "text": "字面量只读，修改可能异常"
        },
        {
          "key": "D",
          "text": "编译失败，无法运行"
        }
      ],
      "answer": "C",
      "explanation": "**为什么**：字符串字面量通常放在只读存储区（Flash/只读段），多个引用还可能共享同一份，写入它属于未定义行为，常触发内存保护异常。\n\n**怎么做到**：要修改就用字符数组 `char s[] = \"abc\";`，数组在栈/ RAM 上复制一份可写内容，再改元素。\n\n**类比**：`char *` 指向的是玻璃展柜里的样本（看可以、别动），`char[]` 是给你的可写副本。\n\n**STM32 对应**：嵌入式里字面量就在 Flash，写 Flash 需专门解锁流程，直接当 RAM 写会进 HardFault；可改字符串务必声明成数组。\n\n**易错点**：这通常能编译通过（语法没错），崩在运行期，所以不是编译错误；指针指向的内容只读，指针本身可改指别处。"
    },
    {
      "id": "nc-100",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "二级指针",
        "指针",
        "传参"
      ],
      "question": "想在函数内修改调用者的一个指针（让它指向别处），参数应声明为？",
      "options": [
        {
          "key": "A",
          "text": "直接传变量的值"
        },
        {
          "key": "B",
          "text": "一级指针，传指针本身"
        },
        {
          "key": "C",
          "text": "二级指针，传指针的地址"
        },
        {
          "key": "D",
          "text": "用 void 即可"
        }
      ],
      "answer": "C",
      "explanation": "**为什么**：函数参数是副本，传一级指针只能改它指向的内容，改不了调用者那个指针变量本身；要改指针，就得传“指针的地址”，即二级指针。\n\n**怎么做到**：形参 `int **pp`，调用 `f(&p)`，函数里 `*pp = new_ptr;` 就把外部 p 改指向新地址。\n\n**类比**：想让别人改你手里指示牌指向哪，光把牌子内容给他没用，得把“放牌子的位置”也给他。\n\n**STM32 对应**：内存分配函数封装 `int alloc(void **out)`、链表头插入修改头指针，都用二级指针回传。\n\n**易错点**：一级指针改的是指向对象，二级指针才能改指针本身；这是链表 `**head` 操作的核心，别用错层级。"
    },
    {
      "id": "nc-051",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "内存对齐",
        "对齐",
        "性能"
      ],
      "question": "32 位 MCU 上，结构体成员为什么默认要做内存对齐，而不是一个紧挨着一个放？",
      "options": [
        {
          "key": "A",
          "text": "对齐后数据会自动进行加密"
        },
        {
          "key": "B",
          "text": "对齐后单次总线即可取完，访问更快"
        },
        {
          "key": "C",
          "text": "对齐后变量能表示更大的范围"
        },
        {
          "key": "D",
          "text": "对齐后变量占用的字节更少"
        }
      ],
      "answer": "B",
      "explanation": "**为什么需要**：32 位 CPU 的数据总线一次按 4 字节（一个字）从地址为 4 倍数的位置取数。若一个 4 字节变量横跨在两个字的边界上，CPU 要发起两次总线访问再拼起来，又慢又可能不被支持。\n\n**怎么做到**：编译器在成员之间插入若干填充字节（padding），让每个成员落在其自身大小整数倍的地址上，保证一次总线就能取完。\n\n**类比**：像书架每格正好放 4 本书，对齐就是让每本书从一格的开头摆，抽一本只开一次格；不对齐就是一本书卡在两格之间，得开两个格才能凑出一本。\n\n**STM32 对应**：Cortex-M0 完全不支持非对齐访问，遇到直接 HardFault；M3/M4 部分指令支持但仍有额外开销。DMA 搬运、外设寄存器映射也都要求自然对齐。\n\n**易错点**：填充是编译器加的、不存有效数据，所以 `sizeof` 结构体往往比各成员大小之和大；对齐通常让占用变多而非变少，换来的是访问速度与不报错。"
    },
    {
      "id": "nc-052",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "内存对齐",
        "padding",
        "大小计算"
      ],
      "question": "32 位默认对齐下，这个结构体占多少字节？\n```c\nstruct S { char a; int b; char c; };\n```",
      "options": [
        {
          "key": "A",
          "text": "6"
        },
        {
          "key": "B",
          "text": "12"
        },
        {
          "key": "C",
          "text": "16"
        },
        {
          "key": "D",
          "text": "8"
        }
      ],
      "answer": "B",
      "explanation": "**为什么需要**：int 要 4 字节对齐，而 a 只占 1 字节，后面必须补 3 字节才能让 b 落在 4 的倍数地址；结构体整体还要按最大成员（4）对齐，所以末尾也要补。\n\n**怎么做到**：布局为 a@0，填充@1~3，b@4~7，c@8，尾部填充@9~11，共 12 字节。\n\n**类比**：三人排队上车，每个人（int）必须站在每排 4 座的开头，前面的人坐不满就空着，最后一排也补齐。\n\n**STM32 对应**：定义通信帧、配置结构体时若按 6 字节去算长度就会错位，DMA 按 `sizeof` 传输才正确。\n\n**易错点**：1+4+1=6 是成员净大小，不是结构体大小；把 c 挪到 b 前面、两个 char 放一起可省空间（变成 8 字节），合理排序成员能减少填充。"
    },
    {
      "id": "nc-053",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "内存对齐",
        "规则",
        "对齐"
      ],
      "question": "结构体里每个成员的起始偏移，默认遵循什么规则？",
      "options": [
        {
          "key": "A",
          "text": "偏移为该成员自身大小的整数倍"
        },
        {
          "key": "B",
          "text": "偏移按成员声明顺序连续排列"
        },
        {
          "key": "C",
          "text": "偏移一律从四的倍数处开始"
        },
        {
          "key": "D",
          "text": "偏移由编译器随机进行分配"
        }
      ],
      "answer": "A",
      "explanation": "**为什么需要**：不同类型的访问宽度不同，char 可在任意地址，short 要 2 倍数，int 要 4 倍数，规则按各自的自然对齐宽度走。\n\n**怎么做到**：编译器对每个成员，取其当前位置向上圆整到“该成员自身大小”的整数倍，再放置。\n\n**类比**：不同宽度的车辆停进对应宽度的车位，小车（char）位要求低，大车（int）必须停在宽位起点。\n\n**STM32 对应**：写硬件寄存器映射结构体时，成员类型宽度要和手册一致，偏移才会自动对上寄存器地址。\n\n**易错点**：不是所有成员都一律 4 对齐——char 仍可 1 对齐；也不是连续排列，中间会有填充。"
    },
    {
      "id": "nc-054",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "packed",
        "内存对齐",
        "非对齐"
      ],
      "question": "用 `__packed`（或 pragma pack(1)）取消结构体所有填充后，最主要的代价是？",
      "options": [
        {
          "key": "A",
          "text": "各成员的取值范围会变小"
        },
        {
          "key": "B",
          "text": "编译器会直接拒绝编译"
        },
        {
          "key": "C",
          "text": "非对齐访问变慢，甚至报错"
        },
        {
          "key": "D",
          "text": "结构体占用的空间会变大"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要 packed**：解析网络报文、寄存器位域等需要内存布局与字节流严格一致时，不希望编译器插入填充。\n\n**代价**：成员可能落在非对齐地址，访问时要么拆成多次总线（变慢），要么在不支持非对齐的内核上直接 fault。\n\n**类比**：把家具不留缝地塞满车厢确实省空间，但卡在缝里的箱子每次取都要先挪开周围的，费时。\n\n**STM32 对应**：Cortex-M0 上访问 packed 结构里的 int 会触发 HardFault；常见做法是 packed 只用于存储，取出多字节成员时用 `memcpy` 到对齐变量再用。\n\n**易错点**：packed 让占用变小而不是变大，也不影响取值范围和编译，影响的是访问效率与安全性。"
    },
    {
      "id": "nc-055",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "位域",
        "可移植性",
        "内存布局"
      ],
      "question": "关于 C 的位域（bit-field），下面说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "能保证跨大小端平台都一致"
        },
        {
          "key": "B",
          "text": "所有编译器里的布局完全一致"
        },
        {
          "key": "C",
          "text": "内存布局由实现定义，可移植性差"
        },
        {
          "key": "D",
          "text": "位域只能用在八位类型上"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要位域**：硬件寄存器常按位划分（使能位、标志位），位域想用名字直接访问若干位，省去手写掩码。\n\n**问题**：位域在一个存储单元内从哪头排、跨不跨单元、如何补齐，标准都交给实现决定，不同编译器、不同端序结果不同。\n\n**类比**：同样说“把这一格分成几小格”，靠左分还是靠右分没统一规定，换个施工队排法就变了。\n\n**STM32 对应**：操作寄存器更稳妥的工程做法是用移位掩码（`REG |= (1<<n)`）或位带，而不是依赖位域布局，确保跨编译器一致。\n\n**易错点**：位域底层类型可以是 unsigned int 等，不限于 8 位；它恰恰不能保证端序和布局一致。"
    },
    {
      "id": "nc-056",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "offsetof",
        "宏",
        "内存对齐"
      ],
      "question": "`offsetof(struct S, b)` 这个标准宏返回的是？",
      "options": [
        {
          "key": "A",
          "text": "结构体整体的总字节大小"
        },
        {
          "key": "B",
          "text": "成员 b 的对齐边界字节数"
        },
        {
          "key": "C",
          "text": "成员 b 相对结构体开头的偏移"
        },
        {
          "key": "D",
          "text": "成员 b 自身占用的字节大小"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要**：成员前可能有填充，手算偏移容易错，offsetof 在编译期直接给出该成员距结构体首字节的字节数。\n\n**怎么做到**：编译器利用内部布局信息，把它实现为常量表达式，结果包含前面所有成员与填充。\n\n**类比**：相当于问“这栋楼里某间房离大门走多少米”，连走廊（填充）也算进去，而不是房间本身大小。\n\n**STM32 对应**：写通用序列化、校验寄存器结构体偏移时用 offsetof 断言，能在编译期发现布局与手册不符。\n\n**易错点**：它给的是偏移不是大小，也不是对齐边界；总大小要用 `sizeof(struct S)`。"
    },
    {
      "id": "nc-057",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "大小端",
        "字节序",
        "内存"
      ],
      "question": "32 位值 `0x12345678` 从地址 0x00 开始存放，若该 MCU 是小端，地址 0x00 处的字节是？",
      "options": [
        {
          "key": "A",
          "text": "0x56"
        },
        {
          "key": "B",
          "text": "0x12"
        },
        {
          "key": "C",
          "text": "0x34"
        },
        {
          "key": "D",
          "text": "0x78"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要区分**：一个多字节数要拆成单字节依次存进内存，先放高位还是低位必须有约定。\n\n**怎么做到**：小端（little-endian）把最低有效字节放在最低地址，所以 0x00 放 0x78，往上依次 0x56、0x34、0x12；大端则反过来，0x00 放 0x12。\n\n**类比**：小端像写数字时先写个位，大端像先写最高位；ARM Cortex-M 默认就是小端。\n\n**STM32 对应**：STM32 为小端，而很多传感器/网络协议按大端（高字节在前）传数据，收到后要手动 `ntohs` 式调换字节。\n\n**易错点**：端序只影响多字节数据在内存的排列，不影响该变量在 C 里参与运算时的数值。"
    },
    {
      "id": "nc-058",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "union",
        "内存",
        "大小端"
      ],
      "question": "关于联合体 union，下面说法正确的是？",
      "options": [
        {
          "key": "A",
          "text": "成员共享同一块内存，大小取最大"
        },
        {
          "key": "B",
          "text": "成员各自独立，大小为成员之和"
        },
        {
          "key": "C",
          "text": "联合体不能用来判断大小端"
        },
        {
          "key": "D",
          "text": "同一时刻可同时保存所有成员"
        }
      ],
      "answer": "A",
      "explanation": "**为什么需要**：同一处存储在不同时刻要按不同类型解释（如同一寄存器既当整体又拆字节），没必要为每种类型各开一块内存。\n\n**怎么做到**：所有成员都从同一偏移 0 开始、重叠存放，union 总大小按最大成员，并满足其对齐。\n\n**类比**：像一个多功能插座位，插什么类型的插头就当什么用，但同一时刻只有一种解释有效。\n\n**STM32 对应**：常用 union 配合 char 数组判断本机大小端，或把一个 uint32 寄存器拆成 4 个字节逐位处理。\n\n**易错点**：写一个成员后再读另一个成员属于重解释（类型双关），C 中通过 union 重解释字节是允许的；但不能同时“保存”多个独立成员的值。"
    },
    {
      "id": "nc-059",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "内存对齐",
        "大小端",
        "缓冲区"
      ],
      "question": "用结构体指针直接强转解析外设收到的原始字节流，最容易踩的坑是？",
      "options": [
        {
          "key": "A",
          "text": "结构体内有填充，且端序可能不一致"
        },
        {
          "key": "B",
          "text": "结构体不能定义在函数的外面"
        },
        {
          "key": "C",
          "text": "指针无法指向接收的缓冲区"
        },
        {
          "key": "D",
          "text": "字节流不能被结构体读取"
        }
      ],
      "answer": "A",
      "explanation": "**为什么有风险**：你期望结构体逐字节对应报文，但编译器可能插入填充使偏移错位；同时报文端序若与本机不同，多字节字段会被读反。\n\n**怎么做到**：可靠做法是让结构体 packed（或逐字节 memcpy），再对每个多字节字段显式做端序转换。\n\n**类比**：拿固定格数的表格去套一份外来清单，若表格里藏了空列、且对方数字书写方向相反，直接对就会串行。\n\n**STM32 对应**：解析传感器 UART/SPI 帧、CAN 数据场时，先确认帧无填充、端序一致，再映射，否则数值全错且不报错。\n\n**易错点**：强转本身能编译、能运行，错误是静默的，所以不会有任何编译提示，必须靠对齐与端序检查来防。"
    },
    {
      "id": "nc-060",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "内存对齐",
        "结构体",
        "规则"
      ],
      "question": "结构体总大小（含尾部填充）默认要对齐到什么边界？",
      "options": [
        {
          "key": "A",
          "text": "对齐到第一个成员的大小"
        },
        {
          "key": "B",
          "text": "对齐到最大成员的对齐边界"
        },
        {
          "key": "C",
          "text": "对齐到成员个数的倍数"
        },
        {
          "key": "D",
          "text": "一律对齐到八字节边界"
        }
      ],
      "answer": "B",
      "explanation": "**为什么需要**：结构体常被放进数组，数组元素连续排列。若每个元素不按最严格成员对齐，第二个元素里的大成员就可能落到非对齐地址。\n\n**怎么做到**：编译器把结构体整体大小向上圆整到其“最大对齐要求成员”的整数倍，保证数组中每个元素都自然对齐。\n\n**类比**：包装箱统一按里面最大物件的模数做尺寸，多个箱子并排码放时，每箱的大件都对齐托盘刻度。\n\n**STM32 对应**：结构体数组用于 DMA 一批配置或采样时，元素间距（步长）等于圆整后的 sizeof，控制器按此步进才不会错位。\n\n**易错点**：边界取最大成员而非第一个成员，也不是固定 8；32 位系统常见是 4，除非含 double 等更大对齐类型。"
    },
    {
      "id": "nc-061",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "预处理",
        "define",
        "编译过程"
      ],
      "question": "`#define` 宏替换发生在哪个阶段、本质是什么？",
      "options": [
        {
          "key": "A",
          "text": "编译时按变量类型来替换"
        },
        {
          "key": "B",
          "text": "运行时由 CPU 动态替换"
        },
        {
          "key": "C",
          "text": "链接时链接器做符号替换"
        },
        {
          "key": "D",
          "text": "编译前预处理器做纯文本替换"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要**：C 编译分多步，第一步预处理器专门处理所有 `#` 开头的指令，把宏名在源码里机械替换成替换列表，之后编译器才看到展开后的代码。\n\n**怎么做到**：它不懂 C 语法、不看类型，只是记号（token）级别的文本替换，替换完宏名本身在后续阶段已不存在。\n\n**类比**：像正式排版前的“查找并全部替换”，只认文字长得一样，不理解这句话什么意思。\n\n**STM32 对应**：寄存器位掩码、引脚号、晶振频率等常用宏定义，预处理后被常量替换，不占运行时调用开销。\n\n**易错点**：宏不是函数、没有运行时概念，也不做类型检查；正因为纯文本替换，写错括号要到展开编译时才暴露。"
    },
    {
      "id": "nc-062",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "宏",
        "副作用",
        "未定义行为"
      ],
      "question": "执行下面代码后，`x` 的值是？\n```c\n#define DBL(a) ((a) + (a))\nint x = 1;\nint y = DBL(x++);\n```",
      "options": [
        {
          "key": "A",
          "text": "3"
        },
        {
          "key": "B",
          "text": "1"
        },
        {
          "key": "C",
          "text": "4"
        },
        {
          "key": "D",
          "text": "2"
        }
      ],
      "answer": "A",
      "explanation": "**为什么会这样**：宏是文本替换，`DBL(x++)` 被展开成 `((x++) + (x++))`，参数 `x++` 出现了两次，自增也执行两次，不像函数只求值一次。\n\n**怎么做到**：第一个 `x++` 取值 1 后 x 变 2，第二个 `x++` 取值 2 后 x 变 3，相加得 3 赋给 y，x 最终为 3。\n\n**类比**：你让“把这张票复印两份”，宏却把“撕一张票”这个动作也照做了两遍。\n\n**STM32 对应**：带副作用的表达式（++、读寄存器清标志）绝不能直接传进会重复引用参数的宏，否则寄存器被读/写多次。\n\n**易错点**：同一变量在两个序列点间多次自增，标准里这类写法属于未定义行为，不同编译器结果可能不同，工程上应避免而非依赖具体结果。"
    },
    {
      "id": "nc-063",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "宏",
        "运算符优先级",
        "陷阱"
      ],
      "question": "带参宏为什么每个参数和整体都要包一层括号？",
      "options": [
        {
          "key": "A",
          "text": "防止宏名和变量重名"
        },
        {
          "key": "B",
          "text": "让宏的执行速度更快"
        },
        {
          "key": "C",
          "text": "让宏可以返回一个值"
        },
        {
          "key": "D",
          "text": "防止传入表达式时优先级出错"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要**：宏参数可能是 `a+b` 这种表达式，替换后若不加括号，周围运算符会按优先级重新结合，得到错误结果。\n\n**怎么做到**：把每个参数写成 `(a)`、整个替换列表再套一层 `(...)`，强制先算参数、整体作为一个操作数。\n\n**反例**：`#define MUL(a,b) a*b`，调用 `MUL(1+2,3)` 展开成 `1+2*3=7`，而不是期望的 9；正确写法 `((a)*(b))` 才得 9。\n\n**STM32 对应**：寄存器位操作宏如 `#define BIT(n) (1UL<<(n))`，参数和整体都加括号，传 `x+1` 也不会错。\n\n**易错点**：括号不影响速度，纯粹是正确性措施；只包整体不包参数仍可能出错，两者都要。"
    },
    {
      "id": "nc-064",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "#运算符",
        "字符串化",
        "宏"
      ],
      "question": "宏定义里 `#x` 的作用是？",
      "options": [
        {
          "key": "A",
          "text": "把参数 x 的数值取反"
        },
        {
          "key": "B",
          "text": "把两个记号 x 拼接起来"
        },
        {
          "key": "C",
          "text": "声明一个名为 x 的变量"
        },
        {
          "key": "D",
          "text": "把参数 x 转成字符串字面量"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要**：调试日志常想把变量名连同值一起打印，`#` 让预处理器把传入的记号转成带引号的字符串，省去手写变量名。\n\n**怎么做到**：`#define STR(x) #x`，则 `STR(abc)` 展开成 `\"abc\"`；配合嵌套宏可先展开再字符串化。\n\n**类比**：像给一个词自动加上引号，把“名称”变成“文本”。\n\n**STM32 对应**：断言、调试宏常用 `#x` 把出错的表达式原文打印出来，方便定位是哪条判断失败。\n\n**易错点**：`#` 只在宏参数里有效，是字符串化；记号拼接是另一个运算符 `##`，别混。"
    },
    {
      "id": "nc-065",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "##运算符",
        "记号拼接",
        "宏"
      ],
      "question": "宏里 `##` 运算符的作用是？",
      "options": [
        {
          "key": "A",
          "text": "注释掉一行代码"
        },
        {
          "key": "B",
          "text": "把参数转成字符串"
        },
        {
          "key": "C",
          "text": "把两个记号拼接成一个记号"
        },
        {
          "key": "D",
          "text": "执行逻辑与运算"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要**：想根据参数“拼出”一个标识符，比如统一生成 `GPIOA`、`GPIOB` 这类名字，就要把前缀和参数粘成一个记号。\n\n**怎么做到**：`#define PORT(n) GPIO##n`，`PORT(A)` 展开成 `GPIOA`，拼接结果必须是一个合法记号。\n\n**类比**：像把两个词块焊成一个完整单词，而不是并排摆放。\n\n**STM32 对应**：HAL/标准库的寄存器封装、批量初始化宏常用 `##` 由编号拼出外设名，减少重复代码。\n\n**易错点**：`##` 是拼接不是字符串化（那是 `#`），也不是逻辑与；拼接出的名字若不存在，编译期才报错。"
    },
    {
      "id": "nc-066",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "可变参数宏",
        "VA_ARGS",
        "宏"
      ],
      "question": "`#define LOG(fmt, ...) printf(fmt, __VA_ARGS__)` 里 `__VA_ARGS__` 代表什么？",
      "options": [
        {
          "key": "A",
          "text": "当前所在的源文件名"
        },
        {
          "key": "B",
          "text": "这个宏函数的返回值"
        },
        {
          "key": "C",
          "text": "调用时传入的所有额外参数"
        },
        {
          "key": "D",
          "text": "一个固定空字符串"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要**：像 printf 这类参数个数不固定，宏也要能接收可变数量的参数并原样转发。\n\n**怎么做到**：`...` 占位捕获命名参数之后的所有实参，`__VA_ARGS__` 在替换列表里代表这一整串，展开时整体插入。\n\n**类比**：像一个“万能转发口”，后面来多少件就转多少件。\n\n**STM32 对应**：调试日志宏用可变参数封装 printf，可加级别前缀、统一开关，发布时用条件编译整段关掉。\n\n**易错点**：它代表的是参数序列不是返回值；C99 起支持，至少要有一个额外参数（C20 才有 `__VA_OPT__` 处理空参）。"
    },
    {
      "id": "nc-067",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "条件编译",
        "预处理",
        "裁剪"
      ],
      "question": "`#ifdef DEBUG ... #else ... #endif` 的主要用途是？",
      "options": [
        {
          "key": "A",
          "text": "提高代码运行速度"
        },
        {
          "key": "B",
          "text": "检测变量是否为空"
        },
        {
          "key": "C",
          "text": "按宏是否定义选择性编译"
        },
        {
          "key": "D",
          "text": "运行时切换程序分支"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要**：同一份代码要在调试/发布、不同芯片型号、不同功能开关下编译，没选中的部分根本不进固件，省 Flash、不影响运行。\n\n**怎么做到**：预处理器判断宏是否定义（或 `#if 表达式`真假），只保留符合条件的分支交给编译器，其余丢弃。\n\n**类比**：像出厂前按配置单决定装哪些零件，没选的零件压根不装机，而不是装了再关。\n\n**STM32 对应**：用 `#ifdef USE_FREERTOS`、`#define STM32F4` 等做平台适配和功能裁剪，头文件里大量用条件编译选寄存器定义。\n\n**易错点**：这是编译期选择，不占运行时分支判断；它判断的是宏而非变量的值，所以不能用来检测运行时数据。"
    },
    {
      "id": "nc-068",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "头文件保护",
        "条件编译",
        "头文件"
      ],
      "question": "头文件里写 `#ifndef X / #define X / #endif` 守卫，是为了防止什么？",
      "options": [
        {
          "key": "A",
          "text": "同一头文件被重复包含"
        },
        {
          "key": "B",
          "text": "变量被意外修改"
        },
        {
          "key": "C",
          "text": "程序运行时崩溃"
        },
        {
          "key": "D",
          "text": "编译器优化代码"
        }
      ],
      "answer": "A",
      "explanation": "**为什么需要**：一个源文件可能经多条 `#include` 路径间接包含同一头文件，若重复展开，里面的类型定义、函数声明会出现两次，编译报重复定义。\n\n**怎么做到**：第一次包含时宏 X 未定义，进入并定义 X；再次包含时 `#ifndef` 为假，整段内容被跳过。\n\n**类比**：像进门盖一次章，之后再看到章就不再重复登记。\n\n**STM32 对应**：每个驱动、寄存器定义头文件都带守卫，才能被 main 和各模块安全地多次包含。\n\n**易错点**：守卫宏名要唯一（常用文件名+路径）；`#pragma once` 是非标准但被广泛支持的等价简洁写法，二者都只防重复包含，不防运行时错误。"
    },
    {
      "id": "nc-069",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "内联函数",
        "宏",
        "对比"
      ],
      "question": "相比宏，用 `static inline` 函数的主要好处是？",
      "options": [
        {
          "key": "A",
          "text": "能定义全局变量"
        },
        {
          "key": "B",
          "text": "有类型检查，参数只求值一次"
        },
        {
          "key": "C",
          "text": "在预处理阶段就展开"
        },
        {
          "key": "D",
          "text": "一定比宏占用更少"
        }
      ],
      "answer": "B",
      "explanation": "**为什么需要**：宏无类型检查、参数可能被重复求值，容易出隐蔽 bug；inline 函数保留函数的语义，又能避免普通函数的调用开销。\n\n**怎么做到**：编译器对参数按声明类型检查、只求值一次入栈（或寄存器），并在合适处把函数体内联展开，兼顾安全与效率。\n\n**类比**：宏是不管对错的“照抄”，inline 是“懂规矩的助手”，先核对类型再干活。\n\n**STM32 对应**：短小的寄存器访问、位操作封装优先用 static inline（HAL 头文件里大量如此），复杂逻辑再用普通函数。\n\n**易错点**：inline 是编译期建议、不保证一定内联，也不在预处理阶段；它不保证体积更小，递归/大函数内联反而增大代码。"
    },
    {
      "id": "nc-070",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "宏",
        "预处理",
        "语句封装"
      ],
      "question": "宏定义要写多行时，行尾那个反斜杠 `\\` 的作用是？",
      "options": [
        {
          "key": "A",
          "text": "把这一行注释掉"
        },
        {
          "key": "B",
          "text": "续行，下一行仍属于本宏"
        },
        {
          "key": "C",
          "text": "让宏执行除法"
        },
        {
          "key": "D",
          "text": "标记宏定义结束"
        }
      ],
      "answer": "B",
      "explanation": "**为什么需要**：预处理器默认以换行符作为一条指令的结束，而宏有时要写成多条语句，必须让它忽略这个换行。\n\n**怎么做到**：行尾的 `\\` 紧跟换行，构成“续行转义”，预处理器把下一行拼到同一逻辑行；注意 `\\` 后不能再有空格，否则续行失效。\n\n**类比**：像写文章时的“接下页”，告诉读者这句还没写完。\n\n**STM32 对应**：多语句封装宏（如 `do{...}while(0)` 形式的安全宏）靠续行写成块，调用时像一条语句。\n\n**易错点**：`\\` 是续行不是除法也不是注释；宏定义结束不需要特殊标记，没有续行的第一个换行即结束。"
    },
    {
      "id": "nc-071",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "内存分区",
        "存储区",
        "底层原理"
      ],
      "question": "一个运行中的嵌入式程序，其代码和变量分别落在哪些存储区？",
      "options": [
        {
          "key": "A",
          "text": "所有代码和变量都在栈里面"
        },
        {
          "key": "B",
          "text": "局部变量都存放在 Flash 里"
        },
        {
          "key": "C",
          "text": "代码在 Flash，变量分放 RAM"
        },
        {
          "key": "D",
          "text": "所有的数据都存放在 Flash 里"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要分区**：Flash 掉电不丢、能存代码和常量但写慢；RAM 读写快但掉电丢，适合运行时变量。两者分工，程序才能既持久又快速。\n\n**怎么做到**：代码和常量放 Flash；运行时变量按性质分到 RAM 里的 data、bss、堆、栈四个区。\n\n**类比**：Flash 像仓库（长期存货、取货慢），RAM 像工作台（手边操作、下班清空），不同物料摆不同位置。\n\n**STM32 对应**：STM32 内部 Flash 存固件，SRAM 承载 data/bss/堆/栈，链接脚本（.ld）和启动文件负责划定各段地址。\n\n**易错点**：局部变量在 RAM 的栈上而非 Flash；不是所有东西都在 Flash，掉电后运行时变量本就会丢。"
    },
    {
      "id": "nc-072",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "data段",
        "内存分区",
        "启动文件"
      ],
      "question": "已初始化全局变量 `int g = 5;`，这个 5 在启动时是怎么进到 RAM 的？",
      "options": [
        {
          "key": "A",
          "text": "属 data，初值在 Flash 启动拷入"
        },
        {
          "key": "B",
          "text": "属 bss，启动时清零，不占 Flash"
        },
        {
          "key": "C",
          "text": "属堆，需要手动去申请和释放空间"
        },
        {
          "key": "D",
          "text": "属栈，函数被调用时才去分配空间"
        }
      ],
      "answer": "A",
      "explanation": "**为什么需要**：RAM 掉电后数据丢失，初值 5 必须有个永久保存的出处，而 Flash 掉电不丢，正好存这份初始镜像。\\n\\n**怎么做到**：`g=5` 属于 data 段，启动文件在进入 main 前，把 Flash 里的初值逐字节拷贝到 RAM 的 data 区，之后代码读写的都是 RAM 这份。\\n\\n**类比**：像开店前把仓库（Flash）里的标准摆货搬到柜台（RAM），柜台夜里是空的，每天重新摆。\\n\\n**STM32 对应**：启动汇编里 `__data_start__` 到 `__etext` 的拷贝循环就是这一步，没执行它，全局变量拿不到正确初值。\\n\\n**易错点**：变量本体在 RAM、只有初始副本在 Flash；初值不是 main 里赋的，也不是随机产生的。"
    },
    {
      "id": "nc-073",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "bss段",
        "内存分区",
        "启动文件"
      ],
      "question": "未初始化全局变量 `int g;` 为什么默认是 0？它占用 Flash 吗？",
      "options": [
        {
          "key": "A",
          "text": "属于栈，其值随机且不可预测"
        },
        {
          "key": "B",
          "text": "属 bss，启动清零，不占 Flash"
        },
        {
          "key": "C",
          "text": "属 data，零初值会存入 Flash"
        },
        {
          "key": "D",
          "text": "属于堆，需手动申请分配空间"
        }
      ],
      "answer": "B",
      "explanation": "**为什么需要 bss**：大量未初始化（或显式置 0）的全局变量，若都在 Flash 存一份 0 会浪费空间，于是只记录它们需要多大 RAM。\n\n**怎么做到**：bss 段在 RAM 里只占位置、不占 Flash 内容，启动代码在 main 前把整块 bss 清零，所以读到的是 0。\n\n**类比**：像只登记“需要多少个空盒子”，开工前统一把这些盒子擦干净，而不必在仓库里存一堆空盒。\n\n**STM32 对应**：启动文件里对 `__bss_start__` 到 `__bss_end__` 的清零循环；把大数组改成不初始化可显著减小固件体积。\n\n**易错点**：bss 的 0 是启动代码清出来的、有保证，不是随机值；它不占 Flash 只占 RAM。"
    },
    {
      "id": "nc-074",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "栈",
        "内存分区",
        "函数调用"
      ],
      "question": "函数里的局部变量和返回地址主要存放在哪、由谁管理？",
      "options": [
        {
          "key": "A",
          "text": "Flash，永久保存"
        },
        {
          "key": "B",
          "text": "bss，启动时清零"
        },
        {
          "key": "C",
          "text": "堆，手动分配和释放"
        },
        {
          "key": "D",
          "text": "栈，自动分配，返回即释放"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要栈**：函数调用是嵌套的，每次调用都需要一块私有空间放局部变量、参数、返回地址，返回后要立刻归还。\n\n**怎么做到**：调用时栈指针（SP）向下移动开出栈帧，返回时 SP 回退，整块自动回收，无需手动管理。\n\n**类比**：像一摞叠放的托盘，每进一层函数放一个盘，退出就取走，始终只用最上面那个。\n\n**STM32 对应**：Cortex-M 启动时把 SP 初始化为栈顶，MSP/PSP 管理栈；局部数组过深或递归会造成栈溢出踩坏相邻内存。\n\n**易错点**：返回局部变量的地址是悬空指针——函数返回后该栈帧已失效；栈容量要在链接脚本里预留足够。"
    },
    {
      "id": "nc-075",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "堆",
        "malloc",
        "内存碎片"
      ],
      "question": "用 malloc 得到的内存位于哪、有什么特点？",
      "options": [
        {
          "key": "A",
          "text": "bss，启动自动清零"
        },
        {
          "key": "B",
          "text": "栈，返回自动释放"
        },
        {
          "key": "C",
          "text": "Flash，掉电不丢失"
        },
        {
          "key": "D",
          "text": "堆，手动释放，易碎片化"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要堆**：有些内存在编译期不知道大小、生命周期又不随某次函数调用结束，需要运行时动态申请。\n\n**怎么做到**：堆是 RAM 里一块预留区域，malloc 从中切一块、free 归还，大小和时机由程序员控制；频繁申请释放会产生外部碎片。\n\n**类比**：像一块可自由分格的场地，租还之间会留下大小不一的空隙，可能总量够却找不到连续块。\n\n**STM32 对应**：裸机工程为确定性常改用静态内存池替代 malloc；必须用堆时要在链接脚本设定 `_heap` 大小并防泄漏。\n\n**易错点**：忘记 free 是内存泄漏，free 后再用是悬空指针；堆在 RAM、掉电丢失，不在 Flash。"
    },
    {
      "id": "nc-076",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "static",
        "存储期",
        "作用域"
      ],
      "question": "函数内 `static int cnt;` 与普通局部变量最关键的区别是？",
      "options": [
        {
          "key": "A",
          "text": "每次调用都会重新初始化"
        },
        {
          "key": "B",
          "text": "它会被存放在栈里面"
        },
        {
          "key": "C",
          "text": "生命周期贯穿全程，只初始化一次"
        },
        {
          "key": "D",
          "text": "只能在函数的外面访问"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要**：想让变量在函数多次调用间“记住”上次的值（计数、状态保持），但又不希望它成为谁都能访问的全局变量。\n\n**怎么做到**：static 局部变量具有静态存储期，实际放在 data/bss 而非栈上，整个程序运行期间存活，且只在第一次进入时初始化一次，但作用域仍限本函数。\n\n**类比**：像函数私有的一个“记事本”，别人看不到，但每次进来翻开还是上次那页。\n\n**STM32 对应**：驱动里记录上一次状态、软件计数、单例标志常用 static 局部，避免污染全局命名空间。\n\n**易错点**：它不在栈上、不会随返回释放；默认只初始化一次，不是每次调用重置；作用域仍限函数内。"
    },
    {
      "id": "nc-077",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "static",
        "链接",
        "作用域"
      ],
      "question": "文件顶部写 `static void helper(void)`，这里的 static 作用是？",
      "options": [
        {
          "key": "A",
          "text": "让变量只初始化一次"
        },
        {
          "key": "B",
          "text": "限制作用域到本文件，外部不可见"
        },
        {
          "key": "C",
          "text": "让这个函数执行更快"
        },
        {
          "key": "D",
          "text": "把函数放进 Flash"
        }
      ],
      "answer": "B",
      "explanation": "**为什么需要**：模块内部的辅助函数不希望暴露给其他文件，也避免与别的文件同名函数冲突，就要给它内部链接。\n\n**怎么做到**：文件作用域的 static 把该符号标记为内部链接，仅当前编译单元可见，其他文件即使 extern 声明也链接不到。\n\n**类比**：像房间内部的门，只在本屋能用，走廊上的人看不到也进不来。\n\n**STM32 对应**：驱动文件里不对外的辅助函数、文件级变量加 static 做封装，是 C 实现模块化、避免命名污染的标准手段。\n\n**易错点**：这里的 static 与“保持值/初始化一次”无关（那是 static 局部变量的语义）；它不影响速度，也不改变存放段。"
    },
    {
      "id": "nc-078",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "extern",
        "链接",
        "声明"
      ],
      "question": "头文件里写 `extern int g;`，其含义是？",
      "options": [
        {
          "key": "A",
          "text": "声明 g 在别处定义，不分配内存"
        },
        {
          "key": "B",
          "text": "把 g 存入 Flash"
        },
        {
          "key": "C",
          "text": "让 g 只在本文件用"
        },
        {
          "key": "D",
          "text": "重新定义一个变量 g"
        }
      ],
      "answer": "A",
      "explanation": "**为什么需要**：多个文件要共享同一个全局变量，不能各自定义（会重复），需要一处定义、别处声明。\n\n**怎么做到**：`extern int g;` 只是声明类型、告诉编译器 g 在某个 .c 里定义，不分配内存；链接时再把引用解析到唯一定义处。\n\n**类比**：声明像“这个东西存在、在别处”，定义才是“真正把它造出来”。\n\n**STM32 对应**：共享配置、全局状态在某 .c 定义，头文件 extern 声明供各模块引用；定义只能有一个，否则链接报多重定义。\n\n**易错点**：extern 声明带初值会变成定义；它不限制作用域（那是 static），也不决定存放段。"
    },
    {
      "id": "nc-079",
      "category": "C语言",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "weak",
        "弱符号",
        "启动文件"
      ],
      "question": "中断处理/HAL 回调常用 `__weak` 弱定义，好处是？",
      "options": [
        {
          "key": "A",
          "text": "强制进入 Flash"
        },
        {
          "key": "B",
          "text": "让这个函数更快"
        },
        {
          "key": "C",
          "text": "用户重写同名函数会自动覆盖"
        },
        {
          "key": "D",
          "text": "这个函数不能被调用"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要 weak**：库要预留一个可被用户定制的钩子（如中断向量指向的处理函数、HAL 回调），又得提供默认空实现保证链接通过。\n\n**怎么做到**：弱符号优先级低，用户一旦定义同名强符号，链接器自动用强符号覆盖弱符号；不重写时就用默认实现。\n\n**类比**：像预留的“可替换零件”，你不换就用标配，自己装一个同名的就自动采用你的。\n\n**STM32 对应**：启动文件里所有中断处理函数、HAL 的 `__weak HAL_xxx_Callback` 都是弱定义，用户在工程里写同名函数即生效，无需改库。\n\n**易错点**：弱函数仍可被调用（默认实现）；重写时函数名和签名必须完全一致才会被识别为覆盖，否则只是两个函数。"
    },
    {
      "id": "nc-080",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "存储期",
        "作用域",
        "概念"
      ],
      "question": "C 里的“存储期”（静态/自动/动态）描述的是什么？",
      "options": [
        {
          "key": "A",
          "text": "变量能够取值的范围"
        },
        {
          "key": "B",
          "text": "变量占用字节大小"
        },
        {
          "key": "C",
          "text": "变量的编译优先级"
        },
        {
          "key": "D",
          "text": "变量占用内存的存活时间"
        }
      ],
      "answer": "D",
      "explanation": "**为什么区分存储期**：决定变量何时被分配、何时回收，是理解内存布局和生命周期的基础，和“作用域”（在哪能看见）是两件事。\n\n**怎么做到**：静态存储期（全局、static）全程存活；自动存储期（普通局部）随块进出在栈上分配回收；动态存储期（malloc）由程序员手动控制。\n\n**类比**：存储期是“这张桌子能用多久”，作用域是“在哪些房间能提到它”，别混淆。\n\n**STM32 对应**：判断变量落在 data/bss、栈还是堆，看的就是存储期，进而决定它占不占启动初始化、是否线程安全。\n\n**易错点**：存储期管生命周期不管取值范围或大小；一个 static 局部变量作用域很小但存储期是静态全程。"
    },
    {
      "id": "nc-081",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "可重入",
        "并发",
        "中断"
      ],
      "question": "一个函数被主循环和多个中断同时调用仍保证结果正确，称它是什么？",
      "options": [
        {
          "key": "A",
          "text": "内联函数，编译期展开"
        },
        {
          "key": "B",
          "text": "可重入函数，并发调用安全"
        },
        {
          "key": "C",
          "text": "静态函数，文件内可见"
        },
        {
          "key": "D",
          "text": "递归函数，会调用自身"
        }
      ],
      "answer": "B",
      "explanation": "**为什么需要**：在有中断/RTOS 的系统里，一个函数可能在执行到一半被打断，中断里又调用同一函数，若它依赖共享的可变状态，两次调用就会互相踩。\n\n**怎么做到**：可重入函数不使用函数内 static 或全局可变数据，只依赖局部变量（在各自栈上）和参数，多个执行流同时进入也互不干扰。\n\n**类比**：像每次都自带工具、不共用工作台的工匠，来多少人同时干活都不会抢工具。\n\n**STM32 对应**：ISR 里调用的数学、字符串处理函数必须可重入；标准库的 `strcpy` 等只用栈和参数，天然可重入，而带 static 缓存的版本不行。\n\n**易错点**：可重入不等于递归（那是自己调自己）；它强调的是并发执行安全，关键在不碰共享可变状态。"
    },
    {
      "id": "nc-082",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "可重入",
        "局部变量",
        "共享资源"
      ],
      "question": "写出可重入函数，最关键的一条做法是？",
      "options": [
        {
          "key": "A",
          "text": "只操作局部变量和参数，不碰共享"
        },
        {
          "key": "B",
          "text": "把函数体写得尽量长一些"
        },
        {
          "key": "C",
          "text": "函数不能调用任何其他函数"
        },
        {
          "key": "D",
          "text": "函数内部只使用 static 变量"
        }
      ],
      "answer": "A",
      "explanation": "**为什么**：局部变量在每次调用的栈帧里独立存在，两个执行流各有一份，天然隔离；而 static/全局变量只有一份，并发访问会冲突。\n\n**怎么做到**：状态全部通过参数传入、结果用返回值带出；确需访问共享资源时，用关中断/信号量保护，或做成只读常量。\n\n**类比**：把所有“记忆”放在调用者给的便签（参数、局部）上，而不是写在墙上的公共黑板。\n\n**STM32 对应**：驱动里把上下文指针作为参数传给函数（如 `xxx_handle(inst)`），而非用全局变量，就能同时支持多个外设实例且可重入。\n\n**易错点**：用 static 恰恰破坏可重入；可重入函数可以调用其他可重入函数，不是不能调用。"
    },
    {
      "id": "nc-083",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "ISR",
        "中断",
        "实时性"
      ],
      "question": "中断服务程序（ISR）为什么要求尽量短、尽快返回？",
      "options": [
        {
          "key": "A",
          "text": "会损坏硬件的寄存器"
        },
        {
          "key": "B",
          "text": "会减少 Flash 空间"
        },
        {
          "key": "C",
          "text": "编译器会直接报错"
        },
        {
          "key": "D",
          "text": "会阻塞同级中断，影响实时性"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要**：进入 ISR 后，同优先级或更低优先级中断被挡住（默认），若 ISR 拖很久，其他紧急事件不能及时响应，中断延迟变大，甚至丢中断。\n\n**怎么做到**：ISR 里只做最必要的事——读数据、清标志、置标志或发信号量，重活交给主循环/任务处理（顶半部/底半部思想）。\n\n**类比**：像急救员先把病人抬上车、拉响通知，复杂治疗交给医院，不在现场久拖。\n\n**STM32 对应**：串口 ISR 通常只把字节塞进缓冲、置 flag，解析放主循环；RTOS 里 ISR 用 `FromISR` 系列 API 通知任务。\n\n**易错点**：ISR 长短不影响编译和 Flash，也不会损坏寄存器；代价是实时性，不是资源或语法问题。"
    },
    {
      "id": "nc-084",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "ISR",
        "中断",
        "printf"
      ],
      "question": "下面哪件事不应该在普通 ISR 里直接做？",
      "options": [
        {
          "key": "A",
          "text": "调用阻塞延时或 printf"
        },
        {
          "key": "B",
          "text": "去置一个软件标志位"
        },
        {
          "key": "C",
          "text": "去读一次数据寄存器"
        },
        {
          "key": "D",
          "text": "去写一次硬件寄存器"
        }
      ],
      "answer": "A",
      "explanation": "**为什么不能**：阻塞延时靠忙等或调度，会让 ISR 长时间不返回；printf 往往带缓冲、可能 malloc、还可能触发半主机/串口阻塞，三者都不可接受。\n\n**怎么做到**：ISR 里只做非阻塞的寄存器读写、置标志、给任务发信号量；需要打印就把信息存起来，主循环再打。\n\n**类比**：消防员在火场里不能停下来慢慢写报告，先处置，报告回去再写。\n\n**STM32 对应**：ISR 中用 `xSemaphoreGiveFromISR`、`vTaskNotifyGiveFromISR` 这类专用非阻塞 API，绝不能用普通 `xSemaphoreTake` 死等。\n\n**易错点**：寄存器读写和置标志是 ISR 的正常动作；问题只在“阻塞/慢/不确定”的操作上。"
    },
    {
      "id": "nc-085",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "可重入",
        "ISR",
        "函数设计"
      ],
      "question": "ISR 里调用的函数必须满足什么条件？",
      "options": [
        {
          "key": "A",
          "text": "函数不能有返回值"
        },
        {
          "key": "B",
          "text": "必须是内联的函数"
        },
        {
          "key": "C",
          "text": "必须可重入，不依赖共享状态"
        },
        {
          "key": "D",
          "text": "必须定义在主文件"
        }
      ],
      "answer": "C",
      "explanation": "**为什么**：被调函数若使用共享可变状态，主程序可能正好也在该函数里，中断嵌套调用就会破坏状态，返回后主程序拿到错误结果。\n\n**怎么做到**：保证它可重入（只用局部/参数），或对共享数据关中断保护；与是否内联、有无返回值、写在哪个文件无关。\n\n**类比**：中断里临时借用的工序必须是“随时可安全插队”的，不能依赖一份正被占用的公共状态。\n\n**STM32 对应**：编译工具链提供的库函数多为可重入版；选第三方库时要确认其 ISR 安全性，否则要自己封装。\n\n**易错点**：不要求内联或无返回值，也不要求同文件；唯一硬要求是可重入/共享受保护。"
    },
    {
      "id": "nc-086",
      "category": "C语言",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "值传递",
        "传参",
        "指针"
      ],
      "question": "C 函数默认的参数传递方式及其效果是？",
      "options": [
        {
          "key": "A",
          "text": "全局传递，变量共享"
        },
        {
          "key": "B",
          "text": "地址传递，外部一定被改"
        },
        {
          "key": "C",
          "text": "值传递，改的是副本，不影响外部"
        },
        {
          "key": "D",
          "text": "引用传递，函数内能改外部"
        }
      ],
      "answer": "C",
      "explanation": "**为什么**：实参在调用时被求值、复制一份给形参，函数体内操作的是这个副本，所以改形参不会动到调用者的原变量。\n\n**怎么做到**：想让函数修改外部，就得显式传地址（指针），函数里通过指针解引用改原变量；C 没有 C++ 那种引用语法。\n\n**类比**：像把文件复印一份给对方改，原件不受影响；想让他改原件，得把你家钥匙（地址）给他。\n\n**STM32 对应**：传结构体指针可避免大对象整体拷贝的栈开销，又能让函数改实例；普通小参数用值传递更清晰安全。\n\n**易错点**：传指针本身也是“按值”传（复制地址），只是通过地址能找到原变量；C 默认不存在引用传递。"
    },
    {
      "id": "nc-087",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "栈帧",
        "递归",
        "函数调用"
      ],
      "question": "函数能正确嵌套和递归，硬件/ABI 上靠什么支持？",
      "options": [
        {
          "key": "A",
          "text": "寄存器直接复用不保存"
        },
        {
          "key": "B",
          "text": "编译器会禁止嵌套"
        },
        {
          "key": "C",
          "text": "每次调用建独立栈帧，互不干扰"
        },
        {
          "key": "D",
          "text": "用全局变量保存每次调用"
        }
      ],
      "answer": "C",
      "explanation": "**为什么**：每一层调用都有自己的参数、局部变量和返回地址，必须有独立空间，否则内层会覆盖外层的数据。\n\n**怎么做到**：调用时在栈上压入一个栈帧（含返回地址、保存的寄存器、局部变量），返回时弹出；多层调用的栈帧自然堆叠，递归就是反复压栈。\n\n**类比**：像一摞依次叠放的盘子，每层函数一个盘，最内层用完逐层取走，外层盘子原样还在。\n\n**STM32 对应**：递归深度受栈大小限制，嵌入式栈通常很小，过深会栈溢出导致 HardFault，能用循环/迭代就少用递归。\n\n**易错点**：靠的是栈不是全局变量；寄存器要按调用约定保存，不能直接复用。"
    },
    {
      "id": "nc-088",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "调用约定",
        "寄存器",
        "Cortex-M"
      ],
      "question": "按 AAPCS（Cortex-M 调用约定），函数的整数返回值通常放在哪个寄存器？",
      "options": [
        {
          "key": "A",
          "text": "R1"
        },
        {
          "key": "B",
          "text": "SP"
        },
        {
          "key": "C",
          "text": "R0"
        },
        {
          "key": "D",
          "text": "LR"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要约定**：调用者和被调用者必须就“参数放哪、返回值放哪、谁负责保存寄存器”达成一致，才能独立编译又正确链接。\n\n**怎么做到**：AAPCS 规定前 4 个参数用 R0~R3，更多参数走栈；整数/指针返回值放 R0，被调用者保存 R4~R11，LR(R14) 存返回地址，SP(R13) 是栈指针。\n\n**类比**：像窗口交接的固定流程——东西统一放第一个托盘（R0），双方都知道去哪取。\n\n**STM32 对应**：看反汇编时函数末尾 `bx lr` 之前，返回值已在 R0；理解这点能看懂编译器生成的汇编和内联汇编接口。\n\n**易错点**：R1 配合 R0 可返回 64 位值，但单字返回是 R0；SP/LR 不用于返回值。"
    },
    {
      "id": "nc-089",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "中断",
        "栈帧",
        "Cortex-M"
      ],
      "question": "Cortex-M 进异常时硬件自动压栈（xPSR、PC、LR、R12、R3~R0），主要目的是？",
      "options": [
        {
          "key": "A",
          "text": "去重置栈指针的值"
        },
        {
          "key": "B",
          "text": "去提高中断的优先级"
        },
        {
          "key": "C",
          "text": "去清空所有寄存器内容"
        },
        {
          "key": "D",
          "text": "保存现场，返回后能继续执行"
        }
      ],
      "answer": "D",
      "explanation": "**为什么**：异常会打断正在执行的代码，而 ISR 也要用这些寄存器，若不保存，返回后原代码的寄存器值已被改，无法继续。\n\n**怎么做到**：硬件在进入 ISR 前自动把 8 个寄存器压进当前栈，ISR 执行完，异常返回指令触发硬件自动出栈恢复，无需手动写保存代码。\n\n**类比**：像进手术室前把随身物品统一登记存放，出来原样领回，过程中被别人用了也不影响。\n\n**STM32 对应**：这是 Cortex-M 相比传统 ARM 的硬件自动入栈，减少了软件延迟；栈内容里的 PC 就是被打断处，HardFault 时可据此定位。\n\n**易错点**：压栈是保存不是清空，也不改优先级或 SP；SP 会移动但不是重置，返回即恢复。"
    },
    {
      "id": "nc-090",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "volatile",
        "ISR",
        "编译器优化"
      ],
      "question": "主循环和 ISR 都访问的全局标志位，为什么要加 volatile？",
      "options": [
        {
          "key": "A",
          "text": "自动加上互斥保护"
        },
        {
          "key": "B",
          "text": "防止优化进寄存器，每次读内存"
        },
        {
          "key": "C",
          "text": "让变量的存取更快"
        },
        {
          "key": "D",
          "text": "让变量的访问变成原子"
        }
      ],
      "answer": "B",
      "explanation": "**为什么**：编译器若发现主循环里反复读一个变量、循环内又没改它，可能把它缓存到寄存器甚至优化掉判断；但变量会在 ISR 中被改，缓存就读不到新值。\n\n**怎么做到**：volatile 告诉编译器每次都从内存重新加载、不做缓存优化，保证 ISR 改完主循环能立刻看到。\n\n**类比**：在公告栏（内存）前每次都抬头看最新通知，而不是把第一次看到的内容记在小本本（寄存器）上反复用。\n\n**STM32 对应**：所有外设寄存器、ISR 与主程序共享的标志都要 volatile；硬件寄存器头文件里的定义都带 volatile。\n\n**易错点**：volatile 只保证可见性、不保证原子性，也不加锁、不提速；多字节共享变量仍需关中断或用原子操作。"
    },
    {
      "id": "nh-001",
      "category": "单片机",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "ADC",
        "分辨率",
        "模拟输入"
      ],
      "question": "12 位 ADC、参考电压 3.3V，它能分辨的最小电压变化约为？",
      "options": [
        {
          "key": "A",
          "text": "约 0.33 V"
        },
        {
          "key": "B",
          "text": "约 12 mV"
        },
        {
          "key": "C",
          "text": "约 3.3 mV"
        },
        {
          "key": "D",
          "text": "约 0.81 mV"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要分辨率**：ADC 把连续的模拟电压量化成有限个数字档位，12 位有 2^12 = 4096 个码，码越多每档越细。\n\n**怎么算**：1 LSB = Vref / 4096 = 3.3 / 4096 ≈ 0.000806 V ≈ 0.81 mV，这是它能区分的最小变化。\n\n**类比**：像一把 4096 格的尺子量 3.3 米，每格约 0.8 毫米，小于一格的差别读不出来。\n\n**STM32 对应**：STM32F1/F4 多为 12 位 SAR ADC；想分辨更弱信号，可加运放放大、过采样，或选更高位数 ADC。\n\n**易错点**：分母是 4096 不是 4095（码值范围 0~4095）；别用 3.3/12 或 3.3/256 算。"
    },
    {
      "id": "nh-002",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "ADC",
        "换算",
        "公式"
      ],
      "question": "数字量 N 与输入电压 V 的换算关系（Vref 为参考）是？",
      "options": [
        {
          "key": "A",
          "text": "V = Vref / N × 1"
        },
        {
          "key": "B",
          "text": "V = N × 4096 / Vref"
        },
        {
          "key": "C",
          "text": "V = N + Vref × 1"
        },
        {
          "key": "D",
          "text": "V = N × Vref / 4096"
        }
      ],
      "answer": "D",
      "explanation": "**为什么**：数字量 N 表示输入占满量程的 N/4096，乘回 Vref 才是真实电压，这是量化的逆过程。\n\n**怎么做到**：`V = N * Vref / 4096`，整数运算时注意先乘后除减少截断误差，或用定点避免浮点。\n\n**类比**：知道读了第几格、每格多宽，格数乘格宽就是长度。\n\n**STM32 对应**：读 DR 得到 N 后，软件按此式还原电压；用 `uint32_t mv = N*3300/4096` 直接得毫伏，省掉浮点。\n\n**易错点**：顺序别写反，先除后乘会因整数截断丢精度；N 与 Vref 不是相加关系。"
    },
    {
      "id": "nh-003",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "ADC",
        "采样时间",
        "电容"
      ],
      "question": "ADC 为什么要可编程设置“采样时间”，不能无限短？",
      "options": [
        {
          "key": "A",
          "text": "它决定参考电压"
        },
        {
          "key": "B",
          "text": "短采样提高分辨率"
        },
        {
          "key": "C",
          "text": "内部保持电容要时间充电"
        },
        {
          "key": "D",
          "text": "采样越短越省电"
        }
      ],
      "answer": "C",
      "explanation": "**为什么**：采样阶段 ADC 把输入电压接到内部一个保持电容上，电容通过信号源内阻充电，电压稳定到输入值需要时间，没充满就转换会读数偏小。\n\n**怎么做到**：采样时间按 ADC 时钟周期数可编程，信号源内阻越大，要选越长的采样时间保证电容充满。\n\n**类比**：像用水管给一个小桶接水，管子细（内阻大）就得留更多时间，桶没满就量会不准。\n\n**STM32 对应**：数据手册给出最大允许外接阻抗与采样时间的对应表，选采样时间要据此，不能只图快。\n\n**易错点**：采样时间不影响分辨率和参考电压，只影响电容能否充稳；太短读数错，不是更省电或更准。"
    },
    {
      "id": "nh-004",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "ADC",
        "转换时间",
        "SAR"
      ],
      "question": "ADC 一次完整转换的总时间由哪两部分构成？",
      "options": [
        {
          "key": "A",
          "text": "参考时间加时钟时间"
        },
        {
          "key": "B",
          "text": "采样时间加中断时间"
        },
        {
          "key": "C",
          "text": "输入时间加输出时间"
        },
        {
          "key": "D",
          "text": "采样时间加转换时间"
        }
      ],
      "answer": "D",
      "explanation": "**为什么**：SAR ADC 分两步——先采样（保持电容跟踪输入），再逐位逼近转换，两者都占 ADC 时钟周期，要分别算。\n\n**怎么做到**：总时间 = 采样周期数 + 转换周期数（12 位 SAR 约固定 12.5 个周期），再乘 ADC 时钟周期。\n\n**类比**：像先花时间对焦（采样），再花时间拍照（逐位转换），出片时间是两段之和。\n\n**STM32 对应**：算最大采样率时必须把采样时间也算进去，不能只看 12 位转换周期，否则实际吞吐估高了。\n\n**易错点**：中断响应是转换完之后的软件动作，不计入硬件转换时间；没有“参考时间”这种说法。"
    },
    {
      "id": "nh-005",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "ADC",
        "参考电压",
        "Vref"
      ],
      "question": "Vref+ 参考电压在 ADC 里起什么作用？",
      "options": [
        {
          "key": "A",
          "text": "它给 ADC 提供时钟"
        },
        {
          "key": "B",
          "text": "它直接放大输入"
        },
        {
          "key": "C",
          "text": "它是满量程电压基准"
        },
        {
          "key": "D",
          "text": "它决定通道数量"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要**：ADC 判断“输入占满量程的比例”，必须有一个稳定、精确的满量程基准，否则同样的输入在基准漂移时读数会变。\n\n**怎么做到**：Vref 定义码 4095 对应的电压，转换结果是输入相对 Vref 的比值；常用专门基准源或 VDDA。\n\n**类比**：像秤要先定“满秤是多重”，这个标准不准，称出来的数全跟着偏。\n\n**STM32 对应**：Vref+ 常接 VDDA，要求电源干净并加去耦；高精度场景外接独立基准芯片，噪声会直接进结果。\n\n**易错点**：Vref 不提供时钟、不决定通道数，也不放大信号，只定满量程基准；它若不稳，读数就不稳。"
    },
    {
      "id": "nh-006",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "ADC",
        "注入组",
        "规则组"
      ],
      "question": "STM32 ADC 的“注入通道”相比规则通道，特点是？",
      "options": [
        {
          "key": "A",
          "text": "注入通道不用触发"
        },
        {
          "key": "B",
          "text": "可打断规则转换，优先级高"
        },
        {
          "key": "C",
          "text": "只能转换，不能中断"
        },
        {
          "key": "D",
          "text": "注入通道分辨率更低"
        }
      ],
      "answer": "B",
      "explanation": "**为什么需要两组**：常规多通道扫描用规则组，但有些紧急测量要插队立即转，注入组就是为这种高优先级场景预留。\n\n**怎么做到**：注入触发到来时可打断正在进行的规则转换，先转注入通道，完了再恢复规则，两者各有独立数据寄存器。\n\n**类比**：像普通排队（规则组）和 VIP 插队（注入组），VIP 来了先办，办完普通队继续。\n\n**STM32 对应**：电机电流采样等需要与定时器精确同步、立即读取的场景常用注入组，规则组跑常规监测。\n\n**易错点**：注入组同样可中断、要触发、分辨率相同；区别在优先级和可打断，不是精度或触发要求不同。"
    },
    {
      "id": "nh-007",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "ADC",
        "DMA",
        "CPU卸载"
      ],
      "question": "采集多个 ADC 通道，为什么常用 DMA 而不是每个通道都进中断？",
      "options": [
        {
          "key": "A",
          "text": "它会去改变参考电压值"
        },
        {
          "key": "B",
          "text": "自动搬运结果，减少 CPU 介入"
        },
        {
          "key": "C",
          "text": "不用 DMA 就不能转换"
        },
        {
          "key": "D",
          "text": "它能提高 ADC 分辨率"
        }
      ],
      "answer": "B",
      "explanation": "**为什么**：多通道扫描时每个结果都进中断会频繁打断 CPU，浪费在进出中断和搬运上，高速采样还可能丢数据。\n\n**怎么做到**：DMA 自动把每个 DR 值搬到内存数组对应位置，一整轮完成才进一次中断，CPU 只在需要时处理数据。\n\n**类比**：像装了自动传送带，产品下线直接运到货架，不必每件都喊人来搬，一整批到了再通知。\n\n**STM32 对应**：规则组扫描 + DMA 循环模式是多通道采集的标准做法，配合双缓冲可连续不丢点。\n\n**易错点**：DMA 不改分辨率、参考电压，也不是转换的必要条件（可轮询/中断）；它只解决数据搬运效率。"
    },
    {
      "id": "nh-008",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "ADC",
        "输入阻抗",
        "采样时间"
      ],
      "question": "信号源内阻较大时，对 ADC 采样有什么影响？",
      "options": [
        {
          "key": "A",
          "text": "会直接提高转换精度"
        },
        {
          "key": "B",
          "text": "会改变参考电压"
        },
        {
          "key": "C",
          "text": "充电变慢，要加长采样时间"
        },
        {
          "key": "D",
          "text": "内阻大不影响采样"
        }
      ],
      "answer": "C",
      "explanation": "**为什么**：保持电容通过信号源内阻 RC 充电，内阻越大时间常数越大，电压上升越慢，固定采样时间内充不满。\n\n**怎么做到**：要么加长采样时间，要么在前端加电压跟随器（运放）降低输出阻抗，使电容快速充稳。\n\n**类比**：细水管灌满桶更慢，要么多等，要么换粗管（加缓冲器）。\n\n**STM32 对应**：直接接高阻传感器（如某些桥式、分压电路）要核对手册的最大源阻抗，超限读数会偏小且非线性。\n\n**易错点**：内阻影响的是充电速度/准确度，不会提高精度或改 Vref；忽略它是常见的采样误差源。"
    },
    {
      "id": "nh-009",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "ADC",
        "对齐",
        "寄存器"
      ],
      "question": "12 位结果设为右对齐时，数据在 16 位寄存器里如何放置？",
      "options": [
        {
          "key": "A",
          "text": "十二位分散在全部位"
        },
        {
          "key": "B",
          "text": "只存高四位"
        },
        {
          "key": "C",
          "text": "高十二位有效，低位为零"
        },
        {
          "key": "D",
          "text": "低十二位有效，高位为零"
        }
      ],
      "answer": "D",
      "explanation": "**为什么提供对齐选项**：方便不同处理——右对齐直接当 0~4095 的整数运算，左对齐便于移位或凑 16 位高有效位格式。\n\n**怎么做到**：右对齐时 bit0~11 放结果、bit12~15 为 0，读出来就是数值 N；左对齐则结果在 bit4~15。\n\n**类比**：同一份数字在格子里靠左摆还是靠右摆，右对齐个位对齐，直接能加减。\n\n**STM32 对应**：常规软件换算用右对齐最省事；左对齐常用于快速取高位做粗阈值或配合 8 位总线。\n\n**易错点**：右对齐有效位在低端、高位补 0，别和左对齐搞反；12 位不会分散放置。"
    },
    {
      "id": "nh-010",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "ADC",
        "触发",
        "转换"
      ],
      "question": "STM32 ADC 启动一次转换，可以由什么触发？",
      "options": [
        {
          "key": "A",
          "text": "只能由外部引脚"
        },
        {
          "key": "B",
          "text": "只能由软件来启动"
        },
        {
          "key": "C",
          "text": "软件或硬件触发都可以"
        },
        {
          "key": "D",
          "text": "必须 CPU 轮询"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要多种触发**：手动测量可软件启动，周期性、与电机/定时器同步的采样要硬件触发，才能不依赖 CPU 干预、时序精确。\n\n**怎么做到**：可选软件置 ADON/外部线、定时器 CC/TRGO、以及连续转换模式，硬件触发经触发选择器路由。\n\n**类比**：相机既能手动按快门，也能定时器自动拍、外部信号触发，按场景选。\n\n**STM32 对应**：定时器 TRGO 触发 ADC 采样是电机/电源闭环的标准接法，保证每个 PWM 周期固定点采样。\n\n**易错点**：不是只能软件或只能外部，两者都支持；轮询只是读取方式，和触发不是一回事。"
    },
    {
      "id": "nh-011",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "定时器",
        "寄存器",
        "PSC"
      ],
      "question": "通用定时器实现定时，最核心的三个寄存器是？",
      "options": [
        {
          "key": "A",
          "text": "内存、缓存、闪存"
        },
        {
          "key": "B",
          "text": "端口、中断、时钟"
        },
        {
          "key": "C",
          "text": "预分频、计数器、自动重装载"
        },
        {
          "key": "D",
          "text": "接收、发送、波特率"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要这三个**：要把高频总线时钟变成任意长的周期，先分频降低计数频率，再数到目标值就归零重来，三者配合才能精确设定时间。\n\n**怎么做到**：PSC 把输入时钟分频，CNT 按分频后时钟自增，ARR 设定计数上限，到值产生更新事件并清零，循环往复。\n\n**类比**：PSC 像把秒针换成更慢的针，CNT 是走的格数，ARR 是数到几就响铃并重新开始。\n\n**STM32 对应**：TIM 基本计时、PWM、输入捕获都建立在 PSC/CNT/ARR 上，高级定时器还多死区、重复计数器等。\n\n**易错点**：定时不靠 GPIO/RCC 寄存器（那些是外设和时钟门控）；核心是这三个定时寄存器。"
    },
    {
      "id": "nh-012",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "定时器",
        "公式",
        "PSC"
      ],
      "question": "定时器时钟为 CK，定时周期 T 的计算公式（PSC、ARR 为写入值）是？",
      "options": [
        {
          "key": "A",
          "text": "T = PSC × ARR / CK"
        },
        {
          "key": "B",
          "text": "T = CK / (PSC+1)"
        },
        {
          "key": "C",
          "text": "T = (PSC+1)(ARR+1)/CK"
        },
        {
          "key": "D",
          "text": "T = (ARR+1) / CK"
        }
      ],
      "answer": "C",
      "explanation": "**为什么**：分频后计数频率是 CK/(PSC+1)，每个计数周期再乘上要数的个数 (ARR+1)，才是完整定时周期。\n\n**怎么做到**：T = (PSC+1) × (ARR+1) / CK，先定 PSC 选计数频率，再用 ARR 凑目标周期。\n\n**类比**：钟摆每 (PSC+1) 个原始滴答摆一下，一共摆 (ARR+1) 下，总时间两者相乘再除以原频率。\n\n**STM32 对应**：配 1ms SysTick/TIM 中断时，按此式反推 PSC、ARR，常见 72MHz 下 PSC=71、ARR=999 得 1ms。\n\n**易错点**：两处 +1 不能漏（见下题）；只乘 PSC·ARR 会算短，只除 PSC 只得到计数频率不是周期。"
    },
    {
      "id": "nh-013",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "定时器",
        "PSC",
        "ARR"
      ],
      "question": "定时公式里 PSC、ARR 为什么都要 +1？",
      "options": [
        {
          "key": "A",
          "text": "为了提高定时器精度"
        },
        {
          "key": "B",
          "text": "写 0 代表分频一，从零起数"
        },
        {
          "key": "C",
          "text": "写 0 会停止计数"
        },
        {
          "key": "D",
          "text": "硬件会自动加一误差"
        }
      ],
      "answer": "B",
      "explanation": "**为什么**：寄存器是无符号数、从 0 开始，写入 0 表示“不分频/数 1 个”，即实际分频系数和计数个数都比写入值大 1。\n\n**怎么做到**：PSC=0 时计数频率等于 CK（分频 1），ARR=0 时计 1 个就更新，所以物理量是写入值 +1。\n\n**类比**：像从 0 开始报数，报到 N 其实已经数了 N+1 个数。\n\n**STM32 对应**：想 72 分频要写 PSC=71，想数 1000 次写 ARR=999，写错会差一倍/一个周期。\n\n**易错点**：这不是误差或精度措施，写 0 也不会停表；纯粹是“从 0 计数”带来的 +1 关系。"
    },
    {
      "id": "nh-014",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "PWM",
        "定时器",
        "频率"
      ],
      "question": "PWM 输出的频率由什么决定？",
      "options": [
        {
          "key": "A",
          "text": "由 PSC 和 ARR 决定"
        },
        {
          "key": "B",
          "text": "只由 CCR 来决定"
        },
        {
          "key": "C",
          "text": "由 GPIO 速度决定"
        },
        {
          "key": "D",
          "text": "由供电电压来决定"
        }
      ],
      "answer": "A",
      "explanation": "**为什么**：PWM 周期就是计数器一个完整循环的时间，所以频率由分频和重装决定，和普通定时同源。\n\n**怎么做到**：PWM 频率 = CK / ((PSC+1)(ARR+1))，CCR 只决定在周期内何时翻转，不改频率。\n\n**类比**：ARR/PSC 决定“一整个波浪多长”，CCR 决定“波浪里高电平占多少”，两码事。\n\n**STM32 对应**：电机/LED 调光先定开关频率（改 PSC/ARR），再调 CCR 改变占空比。\n\n**易错点**：CCR 调占空比不调频率；GPIO 速度只限制边沿、供电电压与频率无关。"
    },
    {
      "id": "nh-015",
      "category": "单片机",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "PWM",
        "CCR",
        "占空比"
      ],
      "question": "PWM 的占空比由哪个寄存器调节？",
      "options": [
        {
          "key": "A",
          "text": "CCR 比较寄存器"
        },
        {
          "key": "B",
          "text": "ARR 重装载寄存器"
        },
        {
          "key": "C",
          "text": "PSC 预分频寄存器"
        },
        {
          "key": "D",
          "text": "CNT 计数寄存器"
        }
      ],
      "answer": "A",
      "explanation": "**为什么**：CNT 不断与 CCR 比较，匹配时输出翻转，CCR 在周期内的位置就决定高电平持续比例。\n\n**怎么做到**：占空比 = CCR/(ARR+1)（模式不同极性相反），改 CCR 即改占空比，无需改频率。\n\n**类比**：在固定长度的时间条上，CCR 是高/低电平的分界点，移动分界点就改变比例。\n\n**STM32 对应**：呼吸灯、电机调速、电源闭环都靠实时更新 CCR 实现。\n\n**易错点**：ARR 定周期、PSC 定频率、CNT 是运行值，只有 CCR 决定占空比。"
    },
    {
      "id": "nh-016",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "输入捕获",
        "定时器",
        "测量"
      ],
      "question": "输入捕获模式主要用来测量什么？",
      "options": [
        {
          "key": "A",
          "text": "给 CPU 提供时钟"
        },
        {
          "key": "B",
          "text": "测外部信号频率和脉宽"
        },
        {
          "key": "C",
          "text": "直接输出 PWM 波形"
        },
        {
          "key": "D",
          "text": "控制 GPIO 上下拉"
        }
      ],
      "answer": "B",
      "explanation": "**为什么需要**：要测外部脉冲的频率、周期、占空比，软件轮询 GPIO 既不准又耗 CPU，硬件捕获可在边沿瞬间锁存计数值。\n\n**怎么做到**：选定边沿触发，硬件把当前 CNT 锁进 CCR 并可中断，两次相邻捕获差值即周期，结合定时器频率换算频率/脉宽。\n\n**类比**：像秒表在每次过线时自动记下时间，差值就是用时，不用人盯着表。\n\n**STM32 对应**：超声波回波脉宽、转速脉冲、红外解码常用输入捕获；配合两个通道可同时测周期和占空比。\n\n**易错点**：它是“输入”测量，不输出 PWM；不改 GPIO 上下拉，也不提供时钟。"
    },
    {
      "id": "nh-017",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "编码器",
        "定时器",
        "电机"
      ],
      "question": "定时器的编码器接口模式能直接做什么？",
      "options": [
        {
          "key": "A",
          "text": "给编码器供电"
        },
        {
          "key": "B",
          "text": "输出互补 PWM 波形"
        },
        {
          "key": "C",
          "text": "自动产生 ADC 触发"
        },
        {
          "key": "D",
          "text": "据两相脉冲计数并判方向"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要**：正交编码器输出 A/B 两相，靠相位差判方向、脉冲数算位移，软件解码要响应大量边沿，硬件模式可自动处理。\n\n**怎么做到**：定时器把 A/B 相接 TI1/TI2，根据电平变化自动增减 CNT，正转加、反转减，读 CNT 即相对位置。\n\n**类比**：像一个自动里程表，往前走数字加、后退减，不用人逐个记步子。\n\n**STM32 对应**：电机速度/位置闭环、滚轮、旋钮都用编码器模式，配合 ARR 自动回绕处理溢出。\n\n**易错点**：它是计数/判方向，不输出 PWM 也不触发 ADC，更不负责供电。"
    },
    {
      "id": "nh-018",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "互补PWM",
        "死区",
        "电机"
      ],
      "question": "高级定时器驱动半桥，为什么要插入死区时间？",
      "options": [
        {
          "key": "A",
          "text": "降低 PWM 占空比"
        },
        {
          "key": "B",
          "text": "提高 PWM 输出频率"
        },
        {
          "key": "C",
          "text": "防止上下桥臂直通短路"
        },
        {
          "key": "D",
          "text": "减少 Flash 占用"
        }
      ],
      "answer": "C",
      "explanation": "**为什么危险**：开关管开通/关断有延迟，若上管还没完全关、下管就开，上下桥臂会同时导通，电源经两管直接短路，瞬间大电流烧毁器件。\n\n**怎么做到**：在两路互补 PWM 切换处都关断一小段（死区），确保一个彻底关断后另一个才开，死区时长按器件开关特性设置。\n\n**类比**：像电梯门，确认一边完全关好再开另一边，留出安全间隔，不能两扇同时对开。\n\n**STM32 对应**：高级定时器 TIM1/TIM8 才有互补通道和可编程死区，是电机驱动、开关电源的必备功能。\n\n**易错点**：死区不提高频率、不调占空比、不省 Flash，唯一目的是防直通；设太长会增加失真和损耗。"
    },
    {
      "id": "nh-019",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "重复计数器",
        "高级定时器",
        "RCR"
      ],
      "question": "高级定时器的重复计数器 RCR 作用是？",
      "options": [
        {
          "key": "A",
          "text": "提高计数的主频"
        },
        {
          "key": "B",
          "text": "自动重装 CCR 的值"
        },
        {
          "key": "C",
          "text": "每 N 次溢出才进更新事件"
        },
        {
          "key": "D",
          "text": "重复输出同一 PWM 波"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要**：PWM 频率很高时，每次溢出都进更新中断会频繁打断 CPU；想每若干周期才更新一次参数，就用 RCR 分频更新事件。\n\n**怎么做到**：RCR 设定后，要累计 N 次计数周期才产生一次更新事件/中断，PWM 照常输出，只是更新事件被分频。\n\n**类比**：像每转满 N 圈才响一次铃，而不是每圈都响。\n\n**STM32 对应**：电机控制里周期性批量刷新占空比、降低中断频率常用 RCR，只有高级定时器具备。\n\n**易错点**：它不重复 PWM 波形（PWM 一直在跑），也不重装 CCR 或提主频，只控制更新事件频率。"
    },
    {
      "id": "nh-020",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "定时器",
        "更新中断",
        "中断"
      ],
      "question": "定时器更新中断在什么时候触发？",
      "options": [
        {
          "key": "A",
          "text": "写入 ARR 时"
        },
        {
          "key": "B",
          "text": "计数器溢出重装时"
        },
        {
          "key": "C",
          "text": "每次 GPIO 翻转"
        },
        {
          "key": "D",
          "text": "计数器刚启动时"
        }
      ],
      "answer": "B",
      "explanation": "**为什么**：更新事件标志计数器走完一个周期（上溢/下溢），此刻触发中断，软件可周期性执行任务或更新参数。\n\n**怎么做到**：使能 UIE 后，CNT 到 ARR 产生 UEV，置 UIF 并跳转更新 ISR，软件清 UIF。\n\n**类比**：像定时器每走完一圈响一次，响的时刻就是重新开始的瞬间。\n\n**STM32 对应**：周期性采样、任务节拍、PWM 参数刷新都挂在更新中断上，是最常用的定时器中断。\n\n**易错点**：启动或写 ARR 不直接触发（除非配置 URS/UG），GPIO 翻转是输出动作不是中断源；触发点是溢出重装。"
    },
    {
      "id": "nh-021",
      "category": "单片机",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "低功耗",
        "功耗",
        "电池"
      ],
      "question": "电池供电设备为什么要设计低功耗模式，不能一直全速运行？",
      "options": [
        {
          "key": "A",
          "text": "让程序跑更快"
        },
        {
          "key": "B",
          "text": "增加内存容量"
        },
        {
          "key": "C",
          "text": "提高 CPU 主频"
        },
        {
          "key": "D",
          "text": "降低平均电流，延长续航"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要**：CMOS 电路主要在信号翻转时耗电，全速运行电流大，电池容量有限，一直跑很快没电。\n\n**怎么做到**：没事做时让 CPU/外设时钟停下来减少翻转，把平均电流压下去，电池续航 = 容量 / 平均电流。\n\n**类比**：像没人时让电机停转、灯关掉，而不是空转一整宿，省电。\n\n**STM32 对应**：传感器节点、可穿戴设备大部分时间在睡眠，只在采样/上报时短暂唤醒，平均电流可降到微安级。\n\n**易错点**：低功耗是降电流，不提高主频、不增内存，也不提速；全速跑和省电是相反方向。"
    },
    {
      "id": "nh-022",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "低功耗",
        "Sleep",
        "Stop"
      ],
      "question": "Sleep、Stop、Standby 三种模式最核心的区别是？",
      "options": [
        {
          "key": "A",
          "text": "关闭程度不同，越省电保留越少"
        },
        {
          "key": "B",
          "text": "名字不同，效果完全一样"
        },
        {
          "key": "C",
          "text": "只影响 CPU 主频"
        },
        {
          "key": "D",
          "text": "对应三种不同内核"
        }
      ],
      "answer": "A",
      "explanation": "**为什么分多档**：不同场景对“唤醒快不快、状态要不要保留、要多省电”要求不同，需要可选择的多级模式。\n\n**怎么做到**：从 Sleep 到 Stop 再到 Standby，关闭的东西越来越多、功耗越来越低，但保留的状态也越来越少、唤醒代价越大。\n\n**类比**：像待机（只暂停屏幕）、休眠（断电但存盘）、关机（全关），越省电恢复越慢、留的东西越少。\n\n**STM32 对应**：要快速响应选 Sleep/Stop，要长期极低功耗选 Standby，按需求选档。\n\n**易错点**：三档效果不同，不是改名；它们是模式不是不同内核，也不只是调主频。"
    },
    {
      "id": "nh-023",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "Sleep",
        "低功耗",
        "WFI"
      ],
      "question": "Sleep 模式下，CPU 和外设分别是什么状态？",
      "options": [
        {
          "key": "A",
          "text": "全停，SRAM 丢失"
        },
        {
          "key": "B",
          "text": "全部全速运行"
        },
        {
          "key": "C",
          "text": "只有 CPU 运行"
        },
        {
          "key": "D",
          "text": "CPU 停，外设继续运行"
        }
      ],
      "answer": "D",
      "explanation": "**为什么这样设计**：只停 CPU 时钟，外设（UART、定时器等）保持运行，事件一来立刻能中断唤醒，唤醒最快、实现最简单。\n\n**怎么做到**：执行 WFI 进入，CPU 停在等待，外设时钟未关，中断产生时立即唤醒并进入 ISR。\n\n**类比**：像人闭眼休息但耳朵还听着，一叫就醒，周围设备照常运转。\n\n**STM32 对应**：等待串口/定时器事件、又要求微秒级响应时常用 Sleep，省电且几乎无唤醒延迟。\n\n**易错点**：Sleep 不停外设、SRAM 不丢；“全停丢数据”是更深模式，不是 Sleep。"
    },
    {
      "id": "nh-024",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "Stop",
        "低功耗",
        "时钟"
      ],
      "question": "Stop 模式的关键特征是？",
      "options": [
        {
          "key": "A",
          "text": "只有 CPU 停，外设照常"
        },
        {
          "key": "B",
          "text": "SRAM 丢失，等同复位"
        },
        {
          "key": "C",
          "text": "内核继续，仅外设停"
        },
        {
          "key": "D",
          "text": "时钟全停，SRAM 仍保留"
        }
      ],
      "answer": "D",
      "explanation": "**为什么省电又保留状态**：停掉所有 1.8V 域时钟，CPU 和外设都停，但 SRAM 和寄存器内容靠保持供电维持，唤醒后不用重新初始化。\n\n**怎么做到**：进入前可让电压调节器进低功耗模式，EXTI/RTC 唤醒后先恢复时钟（HSI），再从进入处继续。\n\n**类比**：像房间总电闸关掉、人不动，但桌上的东西原样摆着，来电接着干。\n\n**STM32 对应**：需要较长时间睡眠又不想丢运行状态、重初始化，选 Stop，功耗低于 Sleep。\n\n**易错点**：Stop 是时钟全停（区别于 Sleep 只停 CPU），但 SRAM 不丢（区别于 Standby）。"
    },
    {
      "id": "nh-025",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "Standby",
        "低功耗",
        "复位"
      ],
      "question": "Standby 模式最省电，代价是？",
      "options": [
        {
          "key": "A",
          "text": "仅 CPU 停，外设运行"
        },
        {
          "key": "B",
          "text": "SRAM 丢失，唤醒走复位"
        },
        {
          "key": "C",
          "text": "唤醒后从原代码继续"
        },
        {
          "key": "D",
          "text": "寄存器全部保留"
        }
      ],
      "answer": "B",
      "explanation": "**为什么最省电**：1.8V 域彻底断电，SRAM 和大部分寄存器丢失，只有备份域、WKUP 引脚、RTC 等少量电路工作，电流最低。\n\n**代价**：唤醒等同于上电复位，程序从复位向量重新跑，之前的运行状态除备份域外都没了。\n\n**类比**：像关机而非休眠，再开机要重新启动，好处是几乎不耗电。\n\n**STM32 对应**：长期待机、靠按键/RTC 唤醒且不依赖现场状态的产品用 Standby，需要保留的数据先放备份寄存器。\n\n**易错点**：唤醒走复位不是继续执行；寄存器不保留（备份域除外），这是它和 Stop 的根本区别。"
    },
    {
      "id": "nh-026",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "WFI",
        "WFE",
        "低功耗"
      ],
      "question": "进入低功耗等待的 WFI、WFE 两条指令，区别在唤醒机制？",
      "options": [
        {
          "key": "A",
          "text": "WFI 靠中断，WFE 靠事件"
        },
        {
          "key": "B",
          "text": "都只能靠复位来唤醒"
        },
        {
          "key": "C",
          "text": "两者之间完全没区别"
        },
        {
          "key": "D",
          "text": "WFI 靠事件，WFE 靠中断"
        }
      ],
      "answer": "A",
      "explanation": "**为什么两种机制**：WFI（Wait For Interrupt）等任何中断唤醒；WFE（Wait For Event）等事件，可由中断或其他处理器/外设通过 TXEV/事件信号触发，还受 1 位事件寄存器影响，适合多核/信号同步。\n\n**怎么做到**：执行后内核挂起，对应条件满足时唤醒；WFE 若事件寄存器已置位会立即清位并继续，不必真睡。\n\n**类比**：一个等“电话铃”，一个等“信号旗”，来源不同。\n\n**STM32 对应**：裸机中断驱动用 WFI，简单事件等待/多核通信可用 WFE。\n\n**易错点**：两者有明确区别，不是同名；唤醒源不是只能复位，C 把对应关系说反了。"
    },
    {
      "id": "nh-027",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "唤醒源",
        "EXTI",
        "RTC"
      ],
      "question": "下列哪个是常见的低功耗唤醒源？",
      "options": [
        {
          "key": "A",
          "text": "去提高 CPU 的主频"
        },
        {
          "key": "B",
          "text": "去加大供电端的电压"
        },
        {
          "key": "C",
          "text": "去写一次 Flash 存储"
        },
        {
          "key": "D",
          "text": "EXTI 中断或 RTC 闹钟"
        }
      ],
      "answer": "D",
      "explanation": "**为什么这些能唤醒**：低功耗下 CPU 停摆，需要独立于内核、仍工作的信号源来触发唤醒，外部引脚 EXTI、RTC 闹钟、WKUP 引脚正合适。\n\n**怎么做到**：进入睡眠前配置并使能对应唤醒源，事件发生时硬件启动时钟/上电并跳转。\n\n**类比**：像定好闹钟或门铃，睡着也能被特定信号叫醒。\n\n**STM32 对应**：定时采样用 RTC 周期唤醒，按键唤醒用 EXTI/WKUP，是低功耗产品的标准搭配。\n\n**易错点**：提主频、写 Flash、加电压都不是唤醒源，反而更耗电；唤醒要靠专门的事件信号。"
    },
    {
      "id": "nh-028",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "Stop",
        "唤醒",
        "低功耗"
      ],
      "question": "从 Stop 模式被 EXTI 唤醒后，程序如何继续？",
      "options": [
        {
          "key": "A",
          "text": "跳到 BootLoader"
        },
        {
          "key": "B",
          "text": "从进入处下条指令继续"
        },
        {
          "key": "C",
          "text": "重新从复位向量来执行"
        },
        {
          "key": "D",
          "text": "程序将无法继续"
        }
      ],
      "answer": "B",
      "explanation": "**为什么能接着跑**：Stop 保留了 SRAM 和寄存器，内核恢复时钟后现场还在，WFI 唤醒后就执行 WFI 之后那条指令，像没断电一样。\n\n**注意**：唤醒后默认用 HSI，若系统原来用 HSE/PLL，要在代码里重新配回时钟再继续。\n\n**类比**：暂停后恢复播放，进度条还在原处，不是从头播。\n\n**STM32 对应**：这是 Stop 相对 Standby 的优势——无复位、不重初始化，适合频繁睡眠唤醒。\n\n**易错点**：走复位向量是 Standby 的行为；Stop 不跳 BootLoader、也不会无法继续。"
    },
    {
      "id": "nh-029",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "时钟门控",
        "低功耗",
        "RCC"
      ],
      "question": "不进深度睡眠，只关掉不用的外设时钟，为什么能省电？",
      "options": [
        {
          "key": "A",
          "text": "时钟停，逻辑不再翻转"
        },
        {
          "key": "B",
          "text": "让外设跑得更快"
        },
        {
          "key": "C",
          "text": "会减少 SRAM 容量"
        },
        {
          "key": "D",
          "text": "会降低 CPU 主频"
        }
      ],
      "answer": "A",
      "explanation": "**为什么**：CMOS 动态功耗来自时钟驱动下的门电路翻转，时钟一停，该外设内部触发器不再翻转，动态功耗基本消失。\n\n**怎么做到**：通过 RCC 的外设时钟使能寄存器，对未使用的外设关钟，用到再打开，不影响其配置寄存器（断电域除外）。\n\n**类比**：给不用的机器断电，机器不再运转耗电，而不是让它空转。\n\n**STM32 对应**：初始化时只开需要的外设时钟是标准省电措施，也是低功耗设计的第一步。\n\n**易错点**：这是独立于 CPU 主频的开关，不降主频、不缩 SRAM，也不让外设变快。"
    },
    {
      "id": "nh-030",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "低功耗",
        "权衡",
        "唤醒"
      ],
      "question": "选择低功耗模式时，本质是在三者之间权衡？",
      "options": [
        {
          "key": "A",
          "text": "速度、精度、成本"
        },
        {
          "key": "B",
          "text": "电压、电流、电阻"
        },
        {
          "key": "C",
          "text": "主频、内存、闪存"
        },
        {
          "key": "D",
          "text": "功耗、唤醒时间、状态保留"
        }
      ],
      "answer": "D",
      "explanation": "**为什么是这三者**：越省电的模式关得越狠，往往唤醒要先恢复时钟/上电、耗时更长，且保留的状态更少，三者无法同时最优。\n\n**怎么选**：要快响应就接受较高功耗（Sleep），要极低功耗就接受复位和重初始化（Standby），折中选 Stop。\n\n**类比**：在“省电、叫醒速度、东西留不留”之间挑平衡，没有全赢。\n\n**STM32 对应**：根据事件间隔和实时性要求选档，是低功耗设计的核心决策。\n\n**易错点**：主频/内存是硬件配置不是模式权衡项；这里权衡的是功耗与恢复代价。"
    },
    {
      "id": "nh-031",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "CAN",
        "差分",
        "抗干扰"
      ],
      "question": "CAN 总线为什么抗干扰能力强，适合工业环境？",
      "options": [
        {
          "key": "A",
          "text": "用单端信号，电平很高"
        },
        {
          "key": "B",
          "text": "靠用更粗的线"
        },
        {
          "key": "C",
          "text": "用差分信号，共模干扰抵消"
        },
        {
          "key": "D",
          "text": "靠提高供电电压"
        }
      ],
      "answer": "C",
      "explanation": "**为什么抗干扰**：CAN 用 CAN_H、CAN_L 两根线传互补信号，接收端看两者差值。外部干扰同时耦合到两根线（共模），相减时被抵消，只留下有效差分。\n\n**怎么做到**：显性时两线压差大、隐性时压差接近 0，靠差分电压判断 0/1，不依赖单端对地电平。\n\n**类比**：像同时听左右两个相反的声音，环境噪声两边都有，一对比就抵消，只留下真正的信号。\n\n**STM32 对应**：bxCAN 配差分收发器（如 TJA1050），用于汽车、工业多节点组网。\n\n**易错点**：抗干扰靠差分而非单端高电平，与线粗细、供电电压无关。"
    },
    {
      "id": "nh-032",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "CAN",
        "位时序",
        "波特率"
      ],
      "question": "配置 CAN 波特率时，一个位时间由哪些段组成？",
      "options": [
        {
          "key": "A",
          "text": "起始位、数据位、停止位"
        },
        {
          "key": "B",
          "text": "同步段、传播段、相位段"
        },
        {
          "key": "C",
          "text": "分频、计数、重装"
        },
        {
          "key": "D",
          "text": "高电平、低电平两段"
        }
      ],
      "answer": "B",
      "explanation": "**为什么分这么多段**：CAN 各节点用不同晶振、靠位时序硬同步和重同步，需要把一个位划分成多段并配 SJW 补偿相位误差，才能正确采样。\n\n**怎么做到**：一个位 = 同步段(SS) + 传播段(PTS) + 相位段1/2(PBS1/2)，各段时间量子(Tq)之和决定位时间，再由分频定 Tq。\n\n**类比**：像把一拍再细分成几小格，留出对齐和容错的余量，采样点放在小格交界处。\n\n**STM32 对应**：bxCAN 设 BS1、BS2、Prescaler，采样点常取 75%~87.5%，多节点必须配成一致波特率。\n\n**易错点**：起始/停止位是 UART 的概念，不是 CAN 位时序；CAN 是分段时间量子。"
    },
    {
      "id": "nh-033",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "CAN",
        "过滤器",
        "验收滤波"
      ],
      "question": "CAN 外设的过滤器（验收滤波）作用是？",
      "options": [
        {
          "key": "A",
          "text": "增加报文的长度"
        },
        {
          "key": "B",
          "text": "提高总线的波特率"
        },
        {
          "key": "C",
          "text": "只放行指定 ID 的报文"
        },
        {
          "key": "D",
          "text": "给总线供电用"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要**：总线上报文很多，CPU 不关心全部，若全部接收再软件判断会浪费中断和处理，硬件过滤器可先按 ID 筛选。\n\n**怎么做到**：配置过滤器的 ID/掩码（或列表模式），匹配的报文才进 FIFO，不匹配的直接丢弃。\n\n**类比**：像门卫按名单放行，名单上的才让进，无关的拦在门外。\n\n**STM32 对应**：bxCAN 有多个过滤器组，支持掩码/列表、32/16 位模式，减轻 CPU 负担。\n\n**易错点**：它只做筛选，不改波特率、不供电、不增加报文长度。"
    },
    {
      "id": "nh-034",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "CAN",
        "仲裁",
        "ID"
      ],
      "question": "多个节点同时发 CAN 报文，如何决定谁先发？",
      "options": [
        {
          "key": "A",
          "text": "随机抽签来决定"
        },
        {
          "key": "B",
          "text": "谁先发完谁就优先"
        },
        {
          "key": "C",
          "text": "ID 小的优先，非破坏仲裁"
        },
        {
          "key": "D",
          "text": "地址大的优先啊"
        }
      ],
      "answer": "C",
      "explanation": "**为什么不会冲突损坏**：发送时各节点逐位监听总线，发现自己发隐性(1)而总线是显性(0)，就知道有更高优先级报文，主动退出，这是非破坏性仲裁，赢的报文不被打断、无需重发。\n\n**怎么决定优先级**：仲裁场里 ID 数值越小，显性位越多，越优先，报文 ID 同时承担地址和优先级。\n\n**类比**：像几个人同时说话，一听到别人声音更“强”就礼貌停下，让最重要的人先说完，内容不被破坏。\n\n**STM32 对应**：设计时给关键报文分配小 ID，保证实时性。\n\n**易错点**：不是比谁发得快或随机，也不是地址大优先；ID 小优先且仲裁非破坏。"
    },
    {
      "id": "nh-035",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "I2C",
        "时钟拉伸",
        "从机"
      ],
      "question": "I2C 从机使用时钟拉伸（clock stretching）是为了？",
      "options": [
        {
          "key": "A",
          "text": "拉低 SCL 让主机等待"
        },
        {
          "key": "B",
          "text": "拉高 SDA 发送数据"
        },
        {
          "key": "C",
          "text": "直接终止通信"
        },
        {
          "key": "D",
          "text": "提高 I2C 的频率"
        }
      ],
      "answer": "A",
      "explanation": "**为什么需要**：从机可能来不及处理（如要等数据准备好），而主机按固定速率推进，从机可主动拉住时钟让主机暂停，准备好再放开。\n\n**怎么做到**：从机在应答/传输中把 SCL 拉低，主机检测到 SCL 被占就等待，直到从机释放，再继续。\n\n**类比**：像下属说“等我一下”，按下暂停键，上司停在原地等其准备好再继续。\n\n**STM32 对应**：主机驱动要支持时钟拉伸，否则遇到会拉伸的从机可能读错；硬件 I2C 一般自动处理。\n\n**易错点**：拉的是 SCL 时钟线不是 SDA 数据线，目的是暂停不是提速或终止。"
    },
    {
      "id": "nh-036",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "I2C",
        "重复起始",
        "读写"
      ],
      "question": "I2C 重复起始（repeated start）常用于？",
      "options": [
        {
          "key": "A",
          "text": "降低通信速率"
        },
        {
          "key": "B",
          "text": "给总线做复位"
        },
        {
          "key": "C",
          "text": "更换从机地址"
        },
        {
          "key": "D",
          "text": "不释放总线，切换读写"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要**：像读传感器寄存器，要先写寄存器地址再读数据，中间若 STOP 再 START，别的主机可能抢占总线；用重复起始可在不释放总线的情况下发起新传输并改方向。\n\n**怎么做到**：在没有 STOP 的情况下再发一次 START + 地址（R/W 位改变），总线一直被当前主机占用。\n\n**类比**：像同一次对话里先交代“要哪个”再问“是多少”，中间不挂断，别人插不进来。\n\n**STM32 对应**：读 EEPROM/传感器寄存器的标准时序，主机驱动用 repeated start 保证原子性。\n\n**易错点**：它不复位总线、不降低速率，也不更换从机地址，主要是保持占用并切换读写方向。"
    },
    {
      "id": "nh-037",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "SPI",
        "全双工",
        "MOSI"
      ],
      "question": "SPI 为什么能同时收发（全双工）？",
      "options": [
        {
          "key": "A",
          "text": "独立 MOSI 和 MISO 两线"
        },
        {
          "key": "B",
          "text": "它采用半双工轮流而已啊"
        },
        {
          "key": "C",
          "text": "它靠时钟分时复用而已啊"
        },
        {
          "key": "D",
          "text": "它只有一根数据线而已啊"
        }
      ],
      "answer": "A",
      "explanation": "**为什么能同时**：主机出从机入用 MOSI，从机出主机入用 MISO，两条独立数据线各走一个方向，配合同一 SCK，一个时钟沿两边同时移位，收发并行。\n\n**怎么做到**：主从各一个移位寄存器首尾相连成环，每来一个 SCK 沿交换一位，发一字节同时收一字节。\n\n**类比**：像两条单向车道并排，一来一往同时进行，不是一条车道轮流放行。\n\n**STM32 对应**：SPI 收发常写 DR 触发时钟，读 DR 取收到的字节，即使只发不收也要读走数据防阻塞。\n\n**易错点**：单线/分时/半双工是 I2C 或特殊 SPI 模式；标准全双工靠 MOSI、MISO 两条独立线。"
    },
    {
      "id": "nh-038",
      "category": "单片机",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "SPI",
        "CS",
        "片选"
      ],
      "question": "SPI 一主多从，靠什么选择当前通信的从机？",
      "options": [
        {
          "key": "A",
          "text": "用不同时钟频率"
        },
        {
          "key": "B",
          "text": "用不同从机地址"
        },
        {
          "key": "C",
          "text": "靠 SCK 时钟"
        },
        {
          "key": "D",
          "text": "CS 片选，每从机一根"
        }
      ],
      "answer": "D",
      "explanation": "**为什么用片选**：SPI 没有设备地址，靠一根独立的 CS（NSS）低电平选中某个从机，未选中的从机 MISO 呈高阻、不参与，所以一条总线挂多个从机。\n\n**怎么做到**：每个从机各接一根主机 GPIO 作 CS，通信前拉低对应 CS、结束拉高，其余保持高。\n\n**类比**：像用点名按钮分别呼叫不同的人，按到谁谁才应答，没被点到的保持安静。\n\n**STM32 对应**：CS 通常用普通 GPIO 软件控制，比硬件 NSS 更灵活，方便挂多个从机。\n\n**易错点**：SPI 无地址（区别于 I2C），选从机靠 CS 不是靠地址或频率，SCK 只做同步。"
    },
    {
      "id": "nh-039",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "RTC",
        "32.768k",
        "备份域"
      ],
      "question": "RTC 实时时钟为什么常用 32.768kHz 晶振？",
      "options": [
        {
          "key": "A",
          "text": "频率最高，计时最准"
        },
        {
          "key": "B",
          "text": "它的功耗最大了啊"
        },
        {
          "key": "C",
          "text": "2 的 15 次幂，便于分频"
        },
        {
          "key": "D",
          "text": "能直接驱动 CPU"
        }
      ],
      "answer": "C",
      "explanation": "**为什么是这个频率**：32768 = 2¹⁵，用 15 级二进制分频就能精确得到 1Hz（每秒一次），电路简单、计数准确，且低频晶振功耗小、适合长期供电。\n\n**怎么做到**：LSE 32.768kHz 经 RTC 预分频（异步+同步）产生 1Hz 秒计数，驱动日历。\n\n**类比**：选一个能被 2 整除 15 次的数，像齿轮逐级减半，最后正好每秒走一格。\n\n**STM32 对应**：RTC 属备份域，配 VBAT 电池，主电源断电后仍走时，唤醒可由 RTC 闹钟/WUTR 触发。\n\n**易错点**：它不是高频（高频更耗电），也不驱动 CPU；选它是因为便于分频且低功耗。"
    },
    {
      "id": "nh-040",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "接口选型",
        "I2C",
        "SPI"
      ],
      "question": "板上短距离连一个传感器，最省引脚、靠地址寻址的接口是？",
      "options": [
        {
          "key": "A",
          "text": "SPI 四线，无地址"
        },
        {
          "key": "B",
          "text": "I2C 两线，且有地址"
        },
        {
          "key": "C",
          "text": "CAN 差分，远距离"
        },
        {
          "key": "D",
          "text": "UART 两线，点对点"
        }
      ],
      "answer": "B",
      "explanation": "**为什么选 I2C**：板内短距离、引脚紧张时，I2C 只需 SDA、SCL 两根线，设备靠 7/10 位地址区分，同总线可挂多个器件，最省引脚。\n\n**权衡**：代价是速率比 SPI 低、协议相对复杂；要高速选 SPI，要远距离多节点选 CAN，点对点简单通信选 UART。\n\n**类比**：I2C 像一条共用小道加门牌号，SPI 像多条专线，CAN 像抗干扰长途干线。\n\n**STM32 对应**：EEPROM、温湿度、OLED 常用 I2C；高速 ADC/Flash 用 SPI；工业组网用 CAN。\n\n**易错点**：题目强调“省引脚+有地址”，正是 I2C；SPI 无地址、UART 点对点、CAN 面向远距离。"
    },
    {
      "id": "nh-041",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "Flash",
        "擦除",
        "存储"
      ],
      "question": "往 STM32 内部 Flash 写数据，为什么要先擦除？",
      "options": [
        {
          "key": "A",
          "text": "擦除会扩大其容量"
        },
        {
          "key": "B",
          "text": "擦除能提高写入速度"
        },
        {
          "key": "C",
          "text": "只能 1 写 0，擦除全 1"
        },
        {
          "key": "D",
          "text": "不擦除会损坏 Flash"
        }
      ],
      "answer": "C",
      "explanation": "**为什么必须先擦**：Flash 编程的物理特性是只能把位从 1 改成 0，无法把 0 直接写回 1；而擦除操作把整个单元恢复成全 1，之后才能按需把某些位写成 0。\n\n**怎么做到**：写流程是先解锁、按扇区擦除（全 1）、再半字/字编程，最后上锁。\n\n**类比**：像用铅笔在纸上写，只能涂黑不能涂白，要改就得先把整页擦干净再写。\n\n**STM32 对应**：掉电保存参数、OTA 标志、固件升级都要按“擦—写”流程，且代码在 Flash 上运行时不能擦自己正在执行的扇区。\n\n**易错点**：擦除不为提速、不扩容量，不擦也不会损坏，只是不擦无法保证写入正确。"
    },
    {
      "id": "nh-042",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "Flash",
        "扇区",
        "擦除"
      ],
      "question": "内部 Flash 擦除的最小单位通常是？",
      "options": [
        {
          "key": "A",
          "text": "擦除一个字节"
        },
        {
          "key": "B",
          "text": "整片必须全擦"
        },
        {
          "key": "C",
          "text": "擦除一个位"
        },
        {
          "key": "D",
          "text": "扇区或页，不能按字节"
        }
      ],
      "answer": "D",
      "explanation": "**为什么按块擦**：Flash 擦除电路按扇区/页整体施加高压，无法只擦单个字节，所以最小擦除单位是扇区（F1 中大容量型号为页）。\n\n**怎么做到**：改某字节前要先把它所在扇区整体擦除，常需先读出该扇区数据、改完再整体写回。\n\n**类比**：像一块黑板只能整格擦，不能只擦一个字，要改就得把整格清掉重写。\n\n**STM32 对应**：F4 各扇区大小不一（有 16K/64K/128K），做参数存储要选合适扇区并做磨损均衡。\n\n**易错点**：不能按字节/位擦，但也不必每次擦整片，只擦对应扇区即可。"
    },
    {
      "id": "nh-043",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "Flash",
        "寿命",
        "擦写次数"
      ],
      "question": "内部 Flash 为什么不能频繁擦写同一个位置？",
      "options": [
        {
          "key": "A",
          "text": "会降低 CPU 主频"
        },
        {
          "key": "B",
          "text": "擦写次数有限，超限失效"
        },
        {
          "key": "C",
          "text": "会让芯片发热"
        },
        {
          "key": "D",
          "text": "会减少 SRAM"
        }
      ],
      "answer": "B",
      "explanation": "**为什么有寿命**：每次擦写都靠高压隧穿改变浮栅电荷，反复操作会磨损氧化层，使单元保持电荷能力下降，典型规格约 1 万次（数据手册为准），超限后可能存不住数据。\n\n**怎么应对**：用磨损均衡（wear leveling）把写入分散到不同扇区/地址，配合 EEPROM 模拟或外扩 EEPROM 存高频变量。\n\n**类比**：像一张纸反复擦写会破，轮流用不同区域能让整体用得更久。\n\n**STM32 对应**：频繁更新的参数不要固定写一个地址，掉电高频存储优先用 EEPROM/FRAM。\n\n**易错点**：限制来自擦写磨损，不是发热，也不影响主频或 SRAM。"
    },
    {
      "id": "nh-044",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "看门狗",
        "复位",
        "可靠性"
      ],
      "question": "看门狗为什么能在程序跑飞时复位系统？",
      "options": [
        {
          "key": "A",
          "text": "直接修复错误代码"
        },
        {
          "key": "B",
          "text": "不按时喂狗就复位"
        },
        {
          "key": "C",
          "text": "自动重启计数器"
        },
        {
          "key": "D",
          "text": "提高主频跳过死循环"
        }
      ],
      "answer": "B",
      "explanation": "**原理**：看门狗是一个独立递减计数器，正常程序要在它减到 0 前“喂狗”重装；一旦程序跑飞/死循环没喂，计数器归零就触发系统复位，把系统拉回已知启动状态。\n\n**它解决什么**：不修复 bug，而是在软件失控后自动重启，避免设备永久卡死，是无人值守设备的最后防线。\n\n**类比**：像定时打卡，正常就一直按，一旦没人打卡（死机），系统自动重启。\n\n**STM32 对应**：主循环或专门任务里喂狗，注意别在中断里无条件喂，否则主程序卡死也喂狗、看门狗失效。\n\n**易错点**：它只负责复位，不重启计数器、不提主频、更不能修复代码。"
    },
    {
      "id": "nh-045",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "IWDG",
        "WWDG",
        "看门狗"
      ],
      "question": "独立看门狗 IWDG 和窗口看门狗 WWDG 的主要区别是？",
      "options": [
        {
          "key": "A",
          "text": "IWDG 只能停止模式用"
        },
        {
          "key": "B",
          "text": "这两个看门狗完全相同的啊"
        },
        {
          "key": "C",
          "text": "WWDG 用独立时钟运行"
        },
        {
          "key": "D",
          "text": "IWDG 独立时钟，WWDG 限窗口"
        }
      ],
      "answer": "D",
      "explanation": "**IWDG**：由独立低速时钟 LSI 驱动，主时钟故障也能跑，一旦启动基本停不下来，适合要求最可靠的超时复位。\n\n**WWDG**：用 APB 时钟，要求喂狗时刻必须落在“窗口”内——太早喂（计数器还在上限之上）或太晚（快减到 0）都复位，因此还能检测程序跑太快/时序异常。\n\n**类比**：IWDG 像独立闹钟，只看有没有超时；WWDG 像规定只能在一个时间窗内打卡，太早太晚都不行。\n\n**STM32 对应**：抗时钟故障选 IWDG，要检测时序违规选 WWDG，可同时使用。\n\n**易错点**：两者不同；独立时钟是 IWDG 不是 WWDG，IWDG 也不是只能在停止模式用。"
    },
    {
      "id": "nh-046",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "BOR",
        "POR",
        "复位"
      ],
      "question": "欠压复位 BOR 的作用是？",
      "options": [
        {
          "key": "A",
          "text": "降低静态功耗"
        },
        {
          "key": "B",
          "text": "电压低于阈值时保持复位"
        },
        {
          "key": "C",
          "text": "给电池充电"
        },
        {
          "key": "D",
          "text": "提高供电电压"
        }
      ],
      "answer": "B",
      "explanation": "**为什么需要**：上电/掉电瞬间电压缓慢爬升或跌落，若在电压不足时 CPU 就执行，逻辑和 Flash 读取可能出错。BOR 监测电源，电压低于阈值就强制保持复位，等电压稳定且高于阈值才放行。\n\n**怎么做到**：硬件比较电源电压与 BOR 阈值，欠压时拉复位，阈值可在选项字节中选择档位。\n\n**类比**：像水压不足时机器不启动，等水压够了才允许工作，防止半吊子运行出错。\n\n**STM32 对应**：BOR 比 POR/PDR 更精细、可设阈值，是保证上电可靠和掉电安全的关键。\n\n**易错点**：它只做监测复位，不升压、不省电、不充电。"
    },
    {
      "id": "nh-047",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "MPU",
        "内存保护",
        "Cortex-M"
      ],
      "question": "Cortex-M 的 MPU 内存保护单元主要用来做什么？",
      "options": [
        {
          "key": "A",
          "text": "做浮点运算"
        },
        {
          "key": "B",
          "text": "加快内存访问速度"
        },
        {
          "key": "C",
          "text": "设区域权限，防非法访问"
        },
        {
          "key": "D",
          "text": "增加 SRAM 容量"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要**：把地址空间划分成若干区域，分别设可读/写/可执行、缓存属性和特权等级，防止野指针、栈溢出或任务越界访问不该碰的内存/外设，触发 MemManage 异常。\n\n**怎么做到**：配置区域基址、大小、子区域禁用和访问权限，非法访问立即产生 fault，而不是默默破坏数据。\n\n**类比**：像给不同房间设门禁和权限，越界开门立刻报警，而不是等东西被偷才发现。\n\n**STM32 对应**：RTOS 任务隔离、栈溢出检测、关键寄存器保护常用 MPU，配合 HardFault/MemManage 定位。\n\n**易错点**：MPU 是保护不是提速，不增容量，也不做浮点（那是 FPU）。"
    },
    {
      "id": "nh-048",
      "category": "单片机",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "FPU",
        "浮点",
        "Cortex-M4"
      ],
      "question": "FPU 浮点运算单元的作用是？",
      "options": [
        {
          "key": "A",
          "text": "产生系统时钟"
        },
        {
          "key": "B",
          "text": "保护内存区域"
        },
        {
          "key": "C",
          "text": "硬件加速浮点运算"
        },
        {
          "key": "D",
          "text": "管理中断优先级"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要**：没有 FPU 时，float 运算靠软件库函数一条条整数指令模拟，很慢；FPU 用专门硬件和寄存器（s0-s31）一条指令完成浮点加减乘除，大幅提速。\n\n**怎么做到**：Cortex-M4F/M7 带单精度 FPU，编译时开 -mfloat-abi=hard，浮点参数走 FPU 寄存器。\n\n**类比**：像给数学运算配了专用计算器，本来要手算很多步，现在一次出结果。\n\n**STM32 对应**：电机 PID、滤波、传感器融合等浮点密集算法受益明显；进中断/任务切换要保存 FPU 上下文（惰性压栈）。\n\n**易错点**：FPU 只做浮点，不保护内存（MPU）、不产生时钟、不管中断。"
    },
    {
      "id": "nh-049",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "RDP",
        "读保护",
        "Flash"
      ],
      "question": "Flash 选项字节设置读保护 RDP 主要为了？",
      "options": [
        {
          "key": "A",
          "text": "增加 Flash 容量"
        },
        {
          "key": "B",
          "text": "降低其功耗"
        },
        {
          "key": "C",
          "text": "提高 Flash 速度"
        },
        {
          "key": "D",
          "text": "防止固件被非法读出"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要**：Flash 里是可执行固件，若不保护，别人用调试器直接读出就能复制代码。RDP 分等级，等级 1 阻止调试接口读 Flash，等级 2 进一步永久关闭调试/启动相关功能。\n\n**注意**：从保护级别解除（降到 0）会触发整片 Flash 擦除，防止先保护再偷走代码；写保护(WRP)则防止扇区被误擦写。\n\n**类比**：像给固件加锁，没钥匙读不出来，强行解锁会把内容清空。\n\n**STM32 对应**：量产产品一般开 RDP 等级 1 防抄板，调试阶段保持等级 0。\n\n**易错点**：RDP 是安全保护，不提速、不扩容量、不省电。"
    },
    {
      "id": "nh-050",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "CSS",
        "时钟安全",
        "HSE"
      ],
      "question": "时钟安全系统 CSS 检测到 HSE 失效后会怎样？",
      "options": [
        {
          "key": "A",
          "text": "提高 HSE 频率"
        },
        {
          "key": "B",
          "text": "自动切 HSI 并告警"
        },
        {
          "key": "C",
          "text": "直接复位关机"
        },
        {
          "key": "D",
          "text": "关闭所有外设"
        }
      ],
      "answer": "B",
      "explanation": "**为什么需要**：外部晶振 HSE 可能因损坏/停振而失效，若系统 PLL 锁在 HSE 上会导致时钟丢失。CSS 持续监测 HSE，一旦失效立即把系统时钟切到内部 HSI，保证 CPU 继续运行，并产生可屏蔽中断（CSSI）让软件处理。\n\n**怎么做到**：使能 CSS 后硬件自动切换，软件在中断里可关闭 PLL、重新配时钟、进入安全状态或记录故障。\n\n**类比**：像主电源断了自动切备用电源并报警，设备不停摆。\n\n**STM32 对应**：对时钟可靠性要求高的产品（汽车/工业）会开 CSS，配合看门狗保证容错。\n\n**易错点**：默认是切 HSI 继续运行而非直接关机复位，也无法提高已坏的 HSE，更不会关掉所有外设。"
    },
    {
      "id": "nh-051",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "启动流程",
        "向量表",
        "MSP"
      ],
      "question": "MCU 复位后，执行 main 之前最先做的是？",
      "options": [
        {
          "key": "A",
          "text": "直接运行 main"
        },
        {
          "key": "B",
          "text": "开启全局中断"
        },
        {
          "key": "C",
          "text": "取向量表首项设主栈"
        },
        {
          "key": "D",
          "text": "初始化外设时钟"
        }
      ],
      "answer": "C",
      "explanation": "**为什么先设栈**：复位后还没有任何 C 运行环境，而函数调用、局部变量都要靠栈，所以硬件第一件事就是从向量表第 0 项载入初始主栈指针 MSP，第二项才是复位处理函数地址并跳转。\n\n**启动顺序**：设 MSP → 执行 Reset_Handler → 初始化数据段/清零 bss（SystemInit 配时钟）→ 最后才调 main，全局中断通常在 main 里或启动末尾才开。\n\n**类比**：像开工前先搭好工作台（栈），再准备材料，最后才正式干活。\n\n**STM32 对应**：startup_xxx.s 里 `__Vectors` 第一项是 `__initial_sp`，第二项 `Reset_Handler`，理解它能看懂启动文件。\n\n**易错点**：不是一复位就进 main；时钟/中断初始化都在设栈之后。"
    },
    {
      "id": "nh-052",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "向量表",
        "MSP",
        "中断"
      ],
      "question": "中断向量表最前面两项分别是？",
      "options": [
        {
          "key": "A",
          "text": "栈顶、堆底地址"
        },
        {
          "key": "B",
          "text": "初始 MSP、复位函数"
        },
        {
          "key": "C",
          "text": "时钟、中断函数"
        },
        {
          "key": "D",
          "text": "main、初始化函数"
        }
      ],
      "answer": "B",
      "explanation": "**为什么这样排**：向量表是“异常号 → 处理函数地址”的数组，位置 0 被硬件特殊用作初始 MSP（不是函数地址），位置 1 是复位异常处理，之后依次是 NMI、HardFault、各外设 IRQ。\n\n**怎么用**：发生异常时，硬件按异常号在表中取地址跳转；复位时则取第 0、1 项。\n\n**类比**：像一张通讯录，第一格放“栈起点”，第二格放“复位入口”，后面每个异常各占一格。\n\n**STM32 对应**：启动文件里向量表顺序固定，新增中断要在对应槽位填 ISR 名字，否则进默认中断。\n\n**易错点**：首项是栈指针不是函数；main/时钟/堆都不在向量表前两项。"
    },
    {
      "id": "nh-053",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "NVIC",
        "优先级分组",
        "中断"
      ],
      "question": "NVIC 把优先级拆成抢占和子优先级，靠什么决定两者位数？",
      "options": [
        {
          "key": "A",
          "text": "优先级分组配置"
        },
        {
          "key": "B",
          "text": "中断号大小"
        },
        {
          "key": "C",
          "text": "栈的大小"
        },
        {
          "key": "D",
          "text": "外设时钟配置"
        }
      ],
      "answer": "A",
      "explanation": "**为什么要分组**：优先级位宽有限（如 F1 用高 4 位），需要在“可嵌套层数（抢占位）”和“同抢占内排队数（子优先级位）”之间分配，分组就决定各占几位。\n\n**怎么做到**：设置 SCB->AIRCR 的 PRIGROUP（如 Group2 = 2 位抢占 + 2 位子优先级），整个系统一般只设一次分组，再给每个中断写优先级。\n\n**类比**：像固定数量的名额，决定几档“可插队”、几档“排队顺序”。\n\n**STM32 对应**：HAL_NVIC_SetPriorityGrouping，分组前后不一致会导致抢占/子优先级判断混乱。\n\n**易错点**：由分组决定，与中断号、外设时钟、栈大小无关。"
    },
    {
      "id": "nh-054",
      "category": "单片机",
      "type": "single",
      "difficulty": 2,
      "tags": [
        "抢占优先级",
        "子优先级",
        "嵌套"
      ],
      "question": "抢占优先级和子优先级的核心区别是？",
      "options": [
        {
          "key": "A",
          "text": "抢占可嵌套，子优先级排队"
        },
        {
          "key": "B",
          "text": "两者作用完全相同"
        },
        {
          "key": "C",
          "text": "子优先级可打断抢占"
        },
        {
          "key": "D",
          "text": "都不能中断嵌套"
        }
      ],
      "answer": "A",
      "explanation": "**抢占优先级**：高抢占的中断可以打断正在执行的低抢占中断，形成嵌套，决定谁能抢谁。\n\n**子优先级**：只在抢占优先级相同、多个中断同时挂起时决定先响应谁，不能互相打断。\n\n**比较顺序**：先比抢占，抢占相同再比子优先级，都相同则按中断号（硬件 IRQ 号小的先）。\n\n**类比**：抢占像不同级别可插队，子优先级像同级别排队的先后，同级不能互插。\n\n**STM32 对应**：实时性强的中断给更高抢占优先级；同外设的多个中断用子优先级排顺序。\n\n**易错点**：子优先级不能打断抢占；两者职责不同，不是不能嵌套。"
    },
    {
      "id": "nh-055",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "SVC",
        "系统服务",
        "异常"
      ],
      "question": "SVC 系统服务指令的主要用途是？",
      "options": [
        {
          "key": "A",
          "text": "产生周期滴答"
        },
        {
          "key": "B",
          "text": "主动发起系统服务调用"
        },
        {
          "key": "C",
          "text": "用来做任务切换"
        },
        {
          "key": "D",
          "text": "复位整个系统"
        }
      ],
      "answer": "B",
      "explanation": "**为什么需要**：用户态/应用代码不能直接访问特权硬件，通过 SVC 指令主动陷入 SVC 异常，带一个服务号请求操作系统提供受控接口（如系统调用）。\n\n**怎么做到**：执行 `SVC #n` 触发 SVC 异常，处理函数取出立即数 n 判断要哪个服务。\n\n**类比**：像按服务铃并说明需求，由前台（内核）代你操作受限资源。\n\n**STM32 对应**：裸机少用，RTOS/带特权分级的系统用它做系统调用；任务切换一般用 PendSV，周期节拍用 SysTick。\n\n**易错点**：SVC 是主动服务调用，不做任务切换（PendSV）、不产生周期滴答、不复位。"
    },
    {
      "id": "nh-056",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "PendSV",
        "RTOS",
        "任务切换"
      ],
      "question": "RTOS 为什么把任务切换放在 PendSV 里做？",
      "options": [
        {
          "key": "A",
          "text": "优先级最高，最快"
        },
        {
          "key": "B",
          "text": "能产生周期中断"
        },
        {
          "key": "C",
          "text": "可挂起，优先级最低"
        },
        {
          "key": "D",
          "text": "负责系统复位"
        }
      ],
      "answer": "C",
      "explanation": "**为什么选最低优先级**：任务切换要保存/恢复整组寄存器，若在高优先级中断里执行会打断其他 ISR。PendSV 可设为最低优先级且能被挂起（pending），等所有更高优先级中断处理完才执行，切换不会打断关键 ISR。\n\n**怎么做到**：需要切换时挂起 PendSV，它在安全时机触发，在里面保存当前任务栈、切到下一个任务栈并恢复。\n\n**类比**：像把换班安排在所有急活都做完之后，而不是中途打断。\n\n**STM32 对应**：FreeRTOS 等就用 PendSV 做上下文切换，配合 SysTick 决定何时触发。\n\n**易错点**：它是最低优先级、可挂起，不是最高；周期中断是 SysTick，复位是复位逻辑。"
    },
    {
      "id": "nh-057",
      "category": "单片机",
      "type": "single",
      "difficulty": 1,
      "tags": [
        "SysTick",
        "节拍",
        "RTOS"
      ],
      "question": "SysTick 系统滴答定时器主要用来做什么？",
      "options": [
        {
          "key": "A",
          "text": "输出 PWM 波形"
        },
        {
          "key": "B",
          "text": "做浮点运算"
        },
        {
          "key": "C",
          "text": "提供固定周期节拍"
        },
        {
          "key": "D",
          "text": "做内存保护"
        }
      ],
      "answer": "C",
      "explanation": "**为什么需要**：操作系统调度、延时、超时都需要一个稳定的周期时间基准，SysTick 是内核自带的 24 位递减定时器，所有 Cortex-M 都有，便于 OS 统一移植。\n\n**怎么做到**：配重装载值得到固定周期（如 1ms），每次到 0 触发 SysTick 中断，OS 在里面累加 tick、判断延时和触发调度。\n\n**类比**：像统一的节拍器，每隔固定时间“嗒”一下，大家按这个拍子走。\n\n**STM32 对应**：HAL_GetTick、FreeRTOS 时基都依赖 SysTick；裸机也常用它做非阻塞延时。\n\n**易错点**：它给节拍，不输出 PWM、不做内存保护（MPU）、不做浮点（FPU）。"
    },
    {
      "id": "nh-058",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "VTOR",
        "向量表",
        "重定位"
      ],
      "question": "VTOR 向量表偏移寄存器的作用是？",
      "options": [
        {
          "key": "A",
          "text": "移动栈指针"
        },
        {
          "key": "B",
          "text": "改变中断优先级"
        },
        {
          "key": "C",
          "text": "配置时钟"
        },
        {
          "key": "D",
          "text": "重定位向量表地址"
        }
      ],
      "answer": "D",
      "explanation": "**为什么需要**：默认向量表在 Flash 起始地址 0，但做 BootLoader + App、或把向量表搬到 SRAM 时，应用的向量表不在 0，需要告诉硬件去哪取向量。\n\n**怎么做到**：给 SCB->VTOR 写新向量表基址（要求对齐），之后中断/复位就按新地址取处理函数。\n\n**类比**：像告诉总机“分机表搬到新地址了”，来电按新表转接。\n\n**STM32 对应**：OTA/BootLoader 跳转 App 前要设 VTOR 指向 App 向量表，并保证首项 MSP 正确。\n\n**易错点**：VTOR 只管向量表位置，不改优先级、不移动栈、不配时钟。"
    },
    {
      "id": "nh-059",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "位带",
        "bit-band",
        "原子操作"
      ],
      "question": "位带（bit-band）机制的好处是？",
      "options": [
        {
          "key": "A",
          "text": "减少 Flash"
        },
        {
          "key": "B",
          "text": "原子读写单个位"
        },
        {
          "key": "C",
          "text": "扩大内存容量"
        },
        {
          "key": "D",
          "text": "提高主频"
        }
      ],
      "answer": "B",
      "explanation": "**为什么需要**：普通“读—改—写”某寄存器一位要三条指令，中途若被中断打断可能丢更新（如共享标志位）。位带把一个位映射成一个独立别名地址，对该地址一次读写就等价于操作那一位，且不可被打断。\n\n**怎么做到**：位带区每个位对应位带别名区一个字，写别名地址的 0/1 硬件自动完成原子置位/清零，常用于 SRAM 和外设区。\n\n**类比**：像给每个开关配一个独立按钮，按一下就切，不用先读整排再改一个。\n\n**STM32 对应**：中断和主循环共享的标志位、GPIO 置位用位带最安全；现在也可用 BFX 指令或 HAL 原子操作。\n\n**易错点**：它保证原子位操作，不扩内存、不提主频、不省 Flash。"
    },
    {
      "id": "nh-060",
      "category": "单片机",
      "type": "single",
      "difficulty": 3,
      "tags": [
        "硬件压栈",
        "中断延迟",
        "Cortex-M"
      ],
      "question": "Cortex-M3/M4 进中断时硬件自动压栈，好处是？",
      "options": [
        {
          "key": "A",
          "text": "跳过中断服务"
        },
        {
          "key": "B",
          "text": "减少延迟，无需手动保存"
        },
        {
          "key": "C",
          "text": "提高中断优先级"
        },
        {
          "key": "D",
          "text": "增加栈的容量"
        }
      ],
      "answer": "B",
      "explanation": "**为什么快**：响应中断时硬件自动把 R0-R3、R12、LR、PC、xPSR 这 8 个寄存器压进当前栈，ISR 不用软件 push 这些，进入即可用 C 写，缩短并确定了中断延迟；退出时硬件自动出栈。\n\n**怎么做到**：压栈和取向量并行进行（取指与压栈重叠），进一步降低延迟；ISR 额外用到的寄存器才由编译器在函数里保存。\n\n**类比**：像进门前有人自动帮你把固定装备收好，你直接开始干活，省掉一套手动流程。\n\n**STM32 对应**：这是 Cortex-M 适合用 C 写 ISR、实时性好的重要原因，栈空间要预留够这 8 字（32 字节）。\n\n**易错点**：自动压栈不增加栈容量（反而占用栈），不改优先级、不跳过服务，目的是降低延迟、简化 ISR。"
    }
  ]
};