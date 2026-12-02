window.QUESTION_DATA = {
  "meta": {
    "version": "1.1.0",
    "title": "嵌入式/Linux驱动刷题册",
    "updatedAt": "2026-12-02"
  },
  "categories": [
    "C语言",
    "C++",
    "操作系统",
    "Linux",
    "Linux驱动",
    "单片机",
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
          "text": "`p` 指向的 `int` 数据是常量，不能通过 `p` 修改数据，但 `p` 可以改指向"
        },
        {
          "key": "B",
          "text": "`p` 本身是常量指针，不能再指向别的变量，但可以修改它所指向的数据"
        },
        {
          "key": "C",
          "text": "`p` 和它指向的数据都不可修改"
        },
        {
          "key": "D",
          "text": "该声明语法错误，编译不通过"
        }
      ],
      "answer": "B",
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
          "text": "调用 `kmalloc(..., GFP_KERNEL)` 分配内存"
        },
        {
          "key": "B",
          "text": "调用 `schedule()` 主动让出 CPU"
        },
        {
          "key": "C",
          "text": "通过 `readl()` / `writel()` 读写外设寄存器"
        },
        {
          "key": "D",
          "text": "使用 `mutex_lock()` 获取互斥锁"
        }
      ],
      "answer": [
        "A",
        "B",
        "D"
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
          "text": "只能用在循环语句和 switch-case 语句中"
        },
        {
          "key": "B",
          "text": "嵌套循环中 break 只跳出最近的一层循环"
        },
        {
          "key": "C",
          "text": "for 循环内 switch 里的 break 只跳出 switch，不影响 for"
        },
        {
          "key": "D",
          "text": "一个 break 可以直接跳出多层嵌套循环"
        }
      ],
      "answer": [
        "A",
        "B",
        "C"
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
          "text": "编译器直接报错"
        },
        {
          "key": "B",
          "text": "编译器发现寄存器值在循环里「没变」，把重复读取优化成一次，变成死循环"
        },
        {
          "key": "C",
          "text": "MCU 自动复位"
        },
        {
          "key": "D",
          "text": "没有任何影响"
        }
      ],
      "answer": "B",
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
          "text": "保证每次访问都从内存/寄存器重新读取，不缓存到寄存器"
        },
        {
          "key": "B",
          "text": "保证 `v++` 这类操作的原子性"
        },
        {
          "key": "C",
          "text": "等价于内存屏障，能阻止 CPU 对指令重排序"
        },
        {
          "key": "D",
          "text": "适合修饰硬件寄存器映射变量"
        }
      ],
      "answer": [
        "A",
        "D"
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
          "text": "16"
        }
      ],
      "answer": "C",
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
          "text": "20"
        },
        {
          "key": "C",
          "text": "24"
        },
        {
          "key": "D",
          "text": "32"
        }
      ],
      "answer": "C",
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
          "text": "0x01"
        },
        {
          "key": "B",
          "text": "0x02"
        },
        {
          "key": "C",
          "text": "0x00"
        },
        {
          "key": "D",
          "text": "0x10"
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
          "text": "5"
        },
        {
          "key": "C",
          "text": "6"
        },
        {
          "key": "D",
          "text": "0"
        }
      ],
      "answer": "B",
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
          "text": "都是 int*"
        },
        {
          "key": "B",
          "text": "a 是 int*，b 是 int"
        },
        {
          "key": "C",
          "text": "都是 int"
        },
        {
          "key": "D",
          "text": "编译错误"
        }
      ],
      "answer": "B",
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
          "text": "p 本身不能再改指向别的变量"
        },
        {
          "key": "B",
          "text": "不能通过 p 修改它所指向的数据"
        },
        {
          "key": "C",
          "text": "p 可以改指向，只是数据只读"
        },
        {
          "key": "D",
          "text": "被指向的那个变量本身一定是常量，任何方式都改不了"
        }
      ],
      "answer": [
        "A",
        "B"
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
          "text": "10，5"
        },
        {
          "key": "B",
          "text": "5，10"
        },
        {
          "key": "C",
          "text": "10，6"
        },
        {
          "key": "D",
          "text": "6，5"
        }
      ],
      "answer": "A",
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
          "text": "4,2"
        },
        {
          "key": "B",
          "text": "4,3"
        },
        {
          "key": "C",
          "text": "2,3"
        },
        {
          "key": "D",
          "text": "编译错误"
        }
      ],
      "answer": "A",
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
          "text": "1"
        },
        {
          "key": "B",
          "text": "4"
        },
        {
          "key": "C",
          "text": "8"
        },
        {
          "key": "D",
          "text": "取决于 int 大小"
        }
      ],
      "answer": "B",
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
          "text": "switch 表达式不能是 float / double"
        },
        {
          "key": "B",
          "text": "case 后面必须是整型常量，不能是运行期变量"
        },
        {
          "key": "C",
          "text": "case 没有 break 会穿透，继续执行后续 case 的语句"
        },
        {
          "key": "D",
          "text": "default 子句必须写在所有 case 之后"
        }
      ],
      "answer": [
        "A",
        "B",
        "C"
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
          "text": "4"
        },
        {
          "key": "C",
          "text": "5"
        },
        {
          "key": "D",
          "text": "未定义"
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
          "text": "3"
        },
        {
          "key": "B",
          "text": "4"
        },
        {
          "key": "C",
          "text": "5"
        },
        {
          "key": "D",
          "text": "2"
        }
      ],
      "answer": "A",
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
          "text": "内置类型几乎无差别；C++ 自定义类型（迭代器）前置更高效"
        },
        {
          "key": "B",
          "text": "后置永远比前置快"
        },
        {
          "key": "C",
          "text": "后置不需要临时对象，直接返回引用"
        },
        {
          "key": "D",
          "text": "两者在任何情况下完全等价"
        }
      ],
      "answer": "A",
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
          "text": "i++ 返回的是保存旧值的临时副本（右值），不能被赋值"
        },
        {
          "key": "B",
          "text": "赋值号左边不允许出现表达式"
        },
        {
          "key": "C",
          "text": "变量 i 没有声明"
        },
        {
          "key": "D",
          "text": "C 语言不支持自增运算符"
        }
      ],
      "answer": "A",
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
          "text": "函数内局部变量会屏蔽同名全局变量，默认操作的是局部变量"
        },
        {
          "key": "B",
          "text": "函数内可用块级 extern 声明重新引用全局变量"
        },
        {
          "key": "C",
          "text": "同名本身属于语法错误，编译不通过"
        },
        {
          "key": "D",
          "text": "全局变量在该函数内永远无法访问"
        }
      ],
      "answer": [
        "A",
        "B"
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
          "text": "运行时段错误，字符串常量位于只读存储区"
        },
        {
          "key": "B",
          "text": "正常修改为 Wello"
        },
        {
          "key": "C",
          "text": "编译期直接报错"
        },
        {
          "key": "D",
          "text": "编译器静默忽略修改"
        }
      ],
      "answer": "A",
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
          "text": "2413"
        },
        {
          "key": "B",
          "text": "2414"
        },
        {
          "key": "C",
          "text": "3241"
        },
        {
          "key": "D",
          "text": "241"
        }
      ],
      "answer": "A",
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
          "text": "栈由系统自动分配释放，堆由程序员手动 malloc / free"
        },
        {
          "key": "B",
          "text": "栈空间小且连续，堆空间大但空闲块以链表管理、不连续"
        },
        {
          "key": "C",
          "text": "栈向低地址增长，堆向高地址增长"
        },
        {
          "key": "D",
          "text": "栈走一级缓存速度快，堆走二级缓存相对慢且易产生碎片"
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
          "text": "堆"
        },
        {
          "key": "C",
          "text": ".bss 段"
        },
        {
          "key": "D",
          "text": ".text 段"
        }
      ],
      "answer": "C",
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
          "text": "从右到左"
        },
        {
          "key": "C",
          "text": "随机顺序"
        },
        {
          "key": "D",
          "text": "所有参数同时压入"
        }
      ],
      "answer": "B",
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
          "text": "寄存器数量有限；栈支持嵌套/递归层层保存现场，返回时按栈帧自动恢复"
        },
        {
          "key": "B",
          "text": "寄存器访问速度比内存慢"
        },
        {
          "key": "C",
          "text": "硬件禁止用寄存器传参"
        },
        {
          "key": "D",
          "text": "栈的容量比寄存器小，更安全"
        }
      ],
      "answer": "A",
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
          "text": "一定失败，物理内存不够"
        },
        {
          "key": "B",
          "text": "可能成功，malloc 只预留虚拟地址，物理页首次访问才映射"
        },
        {
          "key": "C",
          "text": "malloc 会立即锁占 1.2G 物理内存"
        },
        {
          "key": "D",
          "text": "编译器会直接拒绝编译"
        }
      ],
      "answer": "B",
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
          "text": "分配的内存不需要 free"
        },
        {
          "key": "C",
          "text": "只能分配字符类型"
        },
        {
          "key": "D",
          "text": "内存分配在栈上"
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
          "text": "直接失败返回 NULL，原数据丢失"
        },
        {
          "key": "B",
          "text": "另找一块足够大的新区域，拷贝旧数据，自动释放旧块"
        },
        {
          "key": "C",
          "text": "只扩容一半"
        },
        {
          "key": "D",
          "text": "清空原数据后重新分配"
        }
      ],
      "answer": "B",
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
          "text": "strcpy"
        },
        {
          "key": "B",
          "text": "strcat"
        },
        {
          "key": "C",
          "text": "strncpy"
        },
        {
          "key": "D",
          "text": "gets"
        }
      ],
      "answer": [
        "A",
        "B",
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
          "text": "8MB"
        },
        {
          "key": "C",
          "text": "1GB"
        },
        {
          "key": "D",
          "text": "64KB"
        }
      ],
      "answer": "B",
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
          "text": "部分架构（如早期 ARM）非对齐访问会触发 fault 异常"
        },
        {
          "key": "B",
          "text": "对齐的数据一个总线周期就能读完，访问效率高"
        },
        {
          "key": "C",
          "text": "对齐避免一个数据跨两个总线字、需要拼接读取"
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
          "text": "4"
        },
        {
          "key": "C",
          "text": "8"
        },
        {
          "key": "D",
          "text": "0"
        }
      ],
      "answer": "B",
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
          "text": "int *p(int, int)"
        },
        {
          "key": "B",
          "text": "int (*p)(int, int)"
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
      "answer": "B",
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
          "text": "后者是指针，指向含 4 个 int 的数组，步长 16 字节"
        },
        {
          "key": "C",
          "text": "前者是一个指针"
        },
        {
          "key": "D",
          "text": "两者声明完全等价"
        }
      ],
      "answer": [
        "A",
        "B"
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
          "text": "指针定义后未初始化"
        },
        {
          "key": "B",
          "text": "free 之后没有置 NULL，继续解引用"
        },
        {
          "key": "C",
          "text": "指针声明时加了 const 修饰"
        },
        {
          "key": "D",
          "text": "函数返回局部变量的地址，栈帧已销毁"
        }
      ],
      "answer": "C",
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
          "text": "指向和内容都不能改"
        },
        {
          "key": "D",
          "text": "语法错误，const 不能放在这里"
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
          "text": "400，8"
        },
        {
          "key": "B",
          "text": "400，400"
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
      "answer": "A",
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
          "text": "编译器直接报错，下标不能为负"
        },
        {
          "key": "B",
          "text": "语法合法，等价于 *(p-1)，向前寻址一个元素"
        },
        {
          "key": "C",
          "text": "运行一定段错误"
        },
        {
          "key": "D",
          "text": "自动取绝对值变成 p[1]"
        }
      ],
      "answer": "B",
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
          "text": "两者之间相隔的元素个数"
        },
        {
          "key": "C",
          "text": "两个指针的地址之和"
        },
        {
          "key": "D",
          "text": "没有意义，编译报错"
        }
      ],
      "answer": "B",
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
          "text": "400"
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
          "text": "100"
        }
      ],
      "answer": "B",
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
          "text": "自动变成 NULL"
        },
        {
          "key": "B",
          "text": "仍保存原地址，变成悬空指针，解引用是未定义行为"
        },
        {
          "key": "C",
          "text": "指针变量本身被销毁"
        },
        {
          "key": "D",
          "text": "指向的内容被清零"
        }
      ],
      "answer": "B",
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
          "text": "加快程序运行速度"
        },
        {
          "key": "B",
          "text": "防止头文件被重复包含导致的重复声明/定义"
        },
        {
          "key": "C",
          "text": "防止变量被修改"
        },
        {
          "key": "D",
          "text": "声明全局变量"
        }
      ],
      "answer": "B",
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
          "text": "36"
        },
        {
          "key": "B",
          "text": "11"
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
      "answer": "B",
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
          "text": "define 在预处理期做文本替换，没有类型检查"
        },
        {
          "key": "B",
          "text": "const 变量有明确类型，编译器做类型检查"
        },
        {
          "key": "C",
          "text": "define 常量在预处理后消失，不占运行期内存"
        },
        {
          "key": "D",
          "text": "const 变量可在调试器中查看，define 无法调试"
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
          "text": "直接从系统/标准库路径搜索"
        },
        {
          "key": "B",
          "text": "先搜索当前文件所在目录"
        },
        {
          "key": "C",
          "text": "先搜索桌面"
        },
        {
          "key": "D",
          "text": "随机选择路径"
        }
      ],
      "answer": "A",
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
          "text": "预处理 → 编译 → 汇编 → 链接"
        },
        {
          "key": "B",
          "text": "编译 → 预处理 → 链接 → 汇编"
        },
        {
          "key": "C",
          "text": "汇编 → 编译 → 预处理 → 链接"
        },
        {
          "key": "D",
          "text": "预处理 → 链接 → 编译 → 汇编"
        }
      ],
      "answer": "A",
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
          "text": "25，6"
        },
        {
          "key": "B",
          "text": "30，7"
        },
        {
          "key": "C",
          "text": "36，7"
        },
        {
          "key": "D",
          "text": "25，7"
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
          "text": "字符串字面量 \"hello\""
        },
        {
          "key": "C",
          "text": "字符 'h'"
        },
        {
          "key": "D",
          "text": "编译错误"
        }
      ],
      "answer": "B",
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
          "text": "标识符 x1"
        },
        {
          "key": "B",
          "text": "字符串 \"x1\""
        },
        {
          "key": "C",
          "text": "x + 1"
        },
        {
          "key": "D",
          "text": "数字 1"
        }
      ],
      "answer": "A",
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
          "text": "求字段自身的大小"
        },
        {
          "key": "C",
          "text": "求整个结构体大小"
        },
        {
          "key": "D",
          "text": "执行一次空指针访问"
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
          "text": "宏在预处理期文本替换，没有类型检查"
        },
        {
          "key": "B",
          "text": "内联函数是真正的函数，编译期做类型检查"
        },
        {
          "key": "C",
          "text": "内联函数体应简短，复杂循环/递归会使编译器放弃内联"
        },
        {
          "key": "D",
          "text": "宏参数可能被重复求值，内联函数参数只求值一次"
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
          "text": "语法不允许，编译报错"
        },
        {
          "key": "C",
          "text": "static 变量不能有初始值"
        },
        {
          "key": "D",
          "text": "会导致链接器找不到符号"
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
          "text": "只调用 Base 析构，Derived 的资源不释放，内存泄漏"
        },
        {
          "key": "B",
          "text": "子类和基类析构都正常调用"
        },
        {
          "key": "C",
          "text": "编译期直接报错"
        },
        {
          "key": "D",
          "text": "程序立即崩溃"
        }
      ],
      "answer": "A",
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
          "text": "虚函数需要虚表和虚表指针，带来空间与间接调用开销，不被继承时纯属浪费"
        },
        {
          "key": "B",
          "text": "虚函数无法被重写"
        },
        {
          "key": "C",
          "text": "C++ 语法禁止普通类使用虚函数"
        },
        {
          "key": "D",
          "text": "虚函数会导致对象无法创建"
        }
      ],
      "answer": "A",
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
          "text": "含虚函数的类生成虚函数表，对象创建时携带指向虚表的指针"
        },
        {
          "key": "B",
          "text": "调用虚函数时通过虚表间接寻址，运行期才确定目标函数"
        },
        {
          "key": "C",
          "text": "子类重写虚函数时，虚表中对应条目被替换为子类函数地址"
        },
        {
          "key": "D",
          "text": "虚函数调用和普通函数开销完全相同"
        }
      ],
      "answer": [
        "A",
        "B",
        "C"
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
          "text": "拷贝构造函数"
        },
        {
          "key": "C",
          "text": "移动构造函数"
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
          "text": "默认构造函数"
        },
        {
          "key": "B",
          "text": "拷贝构造函数"
        },
        {
          "key": "C",
          "text": "拷贝赋值运算符"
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
          "text": "fd 数量有 1024 上限"
        },
        {
          "key": "B",
          "text": "每次调用都要把 fd 集合从用户态拷贝到内核态并线性遍历"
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
          "text": "立即完整复制父进程的所有物理内存"
        },
        {
          "key": "B",
          "text": "采用写时复制（COW），先共享页表和物理页，任一方写入时才复制该页"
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
      "answer": "B",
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
          "text": "不需要子进程退出就能返回退出码"
        },
        {
          "key": "C",
          "text": "可以替代 fork 创建进程"
        },
        {
          "key": "D",
          "text": "只能等待第一个子进程"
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
          "text": "没有 1024 描述符上限，只受进程 fd 上限约束"
        },
        {
          "key": "B",
          "text": "fd 通过 epoll_ctl 注册一次，不用每次等待都重新拷贝全部集合"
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
          "text": "文件最后一个字符"
        },
        {
          "key": "D",
          "text": "文件描述符编号"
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
          "text": "必须在 main 里手动调用"
        },
        {
          "key": "C",
          "text": "编译期执行一次"
        },
        {
          "key": "D",
          "text": "仅在进程退出时执行"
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
          "text": "封装"
        },
        {
          "key": "B",
          "text": "继承"
        },
        {
          "key": "C",
          "text": "多态"
        },
        {
          "key": "D",
          "text": "抽象"
        }
      ],
      "answer": "D",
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
          "text": "public"
        },
        {
          "key": "B",
          "text": "protected"
        },
        {
          "key": "C",
          "text": "private"
        },
        {
          "key": "D",
          "text": "不可见"
        }
      ],
      "answer": "C",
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
          "text": "能，子类拥有全部基类成员"
        },
        {
          "key": "B",
          "text": "不能，private 对子类不可见，可通过 protected/友元开放"
        },
        {
          "key": "C",
          "text": "只有 public 继承才能访问"
        },
        {
          "key": "D",
          "text": "加 virtual 关键字就能访问"
        }
      ],
      "answer": "B",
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
          "text": "构造函数"
        },
        {
          "key": "B",
          "text": "静态成员函数"
        },
        {
          "key": "C",
          "text": "普通非成员函数"
        },
        {
          "key": "D",
          "text": "友元函数"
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
          "text": "连续动态数组，随机访问 O(1)，中间插入/删除 O(n)"
        },
        {
          "key": "B",
          "text": "双向链表，不支持随机访问"
        },
        {
          "key": "C",
          "text": "红黑树，查找 O(log n)"
        },
        {
          "key": "D",
          "text": "哈希表，平均 O(1)"
        }
      ],
      "answer": "A",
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
          "text": "全部失效，指向的旧内存已被释放"
        },
        {
          "key": "B",
          "text": "全部继续有效"
        },
        {
          "key": "C",
          "text": "只有 begin 失效"
        },
        {
          "key": "D",
          "text": "引用和指针不受影响"
        }
      ],
      "answer": "A",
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
          "text": "map 底层红黑树，key 有序，增删查 O(log n)"
        },
        {
          "key": "B",
          "text": "unordered_map 底层哈希表，平均 O(1)，遍历无序"
        },
        {
          "key": "C",
          "text": "map 允许插入重复的 key"
        },
        {
          "key": "D",
          "text": "哈希冲突严重时 unordered_map 退化到 O(n)"
        }
      ],
      "answer": [
        "A",
        "B",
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
          "text": "遍历到 NULL 即可判断"
        },
        {
          "key": "C",
          "text": "给每个节点加 visited 标记"
        },
        {
          "key": "D",
          "text": "反转链表"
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
          "text": "哈希表存已遍历值，O(n)"
        },
        {
          "key": "B",
          "text": "双重循环枚举，O(n²)"
        },
        {
          "key": "C",
          "text": "排序后双指针，O(n log n)"
        },
        {
          "key": "D",
          "text": "二分查找，O(n log n)"
        }
      ],
      "answer": "A",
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
          "text": "排序后固定一个数，再用左右双指针，O(n²)"
        },
        {
          "key": "B",
          "text": "三重循环，O(n³)"
        },
        {
          "key": "C",
          "text": "单个哈希表，O(n)"
        },
        {
          "key": "D",
          "text": "递归枚举，O(2ⁿ)"
        }
      ],
      "answer": "A",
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
          "text": "O(n)，每个元素最多进、出窗口各一次"
        },
        {
          "key": "B",
          "text": "O(n²)"
        },
        {
          "key": "C",
          "text": "O(log n)"
        },
        {
          "key": "D",
          "text": "O(n log n)"
        }
      ],
      "answer": "A",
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
          "text": "每步在「从当前元素重新开始」和「接上前面的最大和」之间取较大值"
        },
        {
          "key": "B",
          "text": "把所有正数累加"
        },
        {
          "key": "C",
          "text": "排序后取最大元素"
        },
        {
          "key": "D",
          "text": "全部元素求和"
        }
      ],
      "answer": "A",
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
          "text": "快速排序"
        },
        {
          "key": "B",
          "text": "归并排序"
        },
        {
          "key": "C",
          "text": "堆排序"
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
          "text": "归并排序"
        },
        {
          "key": "B",
          "text": "快速排序"
        },
        {
          "key": "C",
          "text": "堆排序"
        },
        {
          "key": "D",
          "text": "选择排序"
        }
      ],
      "answer": "A",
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
          "text": "栈，左括号入栈，右括号匹配栈顶"
        },
        {
          "key": "B",
          "text": "队列"
        },
        {
          "key": "C",
          "text": "单向链表"
        },
        {
          "key": "D",
          "text": "二叉树"
        }
      ],
      "answer": "A",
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
          "text": "根 → 左 → 右"
        },
        {
          "key": "B",
          "text": "左 → 根 → 右"
        },
        {
          "key": "C",
          "text": "左 → 右 → 根"
        },
        {
          "key": "D",
          "text": "按层从左到右"
        }
      ],
      "answer": "A",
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
          "text": "数据量足够大即可"
        },
        {
          "key": "C",
          "text": "数据可以无序"
        },
        {
          "key": "D",
          "text": "必须用链表存储"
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
          "text": "O(n)"
        },
        {
          "key": "C",
          "text": "O(n²)"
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
          "text": "已经基本有序，每个元素只比较一次就找到位置"
        },
        {
          "key": "B",
          "text": "完全逆序"
        },
        {
          "key": "C",
          "text": "随机排列"
        },
        {
          "key": "D",
          "text": "全部相等且逆序"
        }
      ],
      "answer": "A",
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
          "text": "递归分治再合并"
        },
        {
          "key": "C",
          "text": "选基准两侧交换"
        },
        {
          "key": "D",
          "text": "构建大顶堆"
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
          "text": "当前未排序部分的最大值被交换到末尾"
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
          "text": "数组逆序"
        }
      ],
      "answer": "A",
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
          "text": "每次选到的基准都是当前最大或最小值，分区极不均衡"
        },
        {
          "key": "B",
          "text": "数据随机分布"
        },
        {
          "key": "C",
          "text": "随机选择基准"
        },
        {
          "key": "D",
          "text": "三数取中选基准"
        }
      ],
      "answer": "A",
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
          "text": "相邻元素两两交换"
        },
        {
          "key": "C",
          "text": "二分插入元素"
        },
        {
          "key": "D",
          "text": "构建堆"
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
          "text": "链表，O(n²)"
        },
        {
          "key": "C",
          "text": "哈希表，O(n)"
        },
        {
          "key": "D",
          "text": "栈，O(n log n)"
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
          "text": "分治递归拆分再有序合并，稳定，O(n log n)，需 O(n) 辅助空间"
        },
        {
          "key": "B",
          "text": "原地排序，O(1) 空间"
        },
        {
          "key": "C",
          "text": "不稳定"
        },
        {
          "key": "D",
          "text": "最坏 O(n²)"
        }
      ],
      "answer": "A",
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
          "text": "rear == front"
        },
        {
          "key": "C",
          "text": "rear == n"
        },
        {
          "key": "D",
          "text": "front == 0"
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
          "text": "(rear - front + n) % n"
        },
        {
          "key": "B",
          "text": "rear - front"
        },
        {
          "key": "C",
          "text": "n"
        },
        {
          "key": "D",
          "text": "rear + front"
        }
      ],
      "answer": "A",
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
          "text": "先进先出 FIFO"
        },
        {
          "key": "B",
          "text": "后进先出 LIFO"
        },
        {
          "key": "C",
          "text": "随机访问"
        },
        {
          "key": "D",
          "text": "按优先级出"
        }
      ],
      "answer": "A",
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
          "text": "队头和队尾都可以进行插入和删除"
        },
        {
          "key": "B",
          "text": "只能从一端操作"
        },
        {
          "key": "C",
          "text": "元素按优先级自动排序"
        },
        {
          "key": "D",
          "text": "容量固定不可扩"
        }
      ],
      "answer": "A",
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
          "text": "逆序"
        },
        {
          "key": "C",
          "text": "随机顺序"
        },
        {
          "key": "D",
          "text": "层序"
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
          "text": "任意节点左右子树高度差不超过 1"
        },
        {
          "key": "B",
          "text": "左右子树本身也都是 AVL 树"
        },
        {
          "key": "C",
          "text": "查找稳定在 O(log n)"
        },
        {
          "key": "D",
          "text": "插入/删除后可能需要单旋或双旋恢复平衡"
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
          "text": "共享地址空间、全局变量、文件描述符；各自独有栈和寄存器上下文"
        },
        {
          "key": "B",
          "text": "所有资源都独有"
        },
        {
          "key": "C",
          "text": "连栈都共享"
        },
        {
          "key": "D",
          "text": "全局变量独有，栈共享"
        }
      ],
      "answer": "A",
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
          "text": "用户态协作式调度，没有内核态切换开销，非抢占，上下文切换极快"
        },
        {
          "key": "B",
          "text": "由内核抢占式调度"
        },
        {
          "key": "C",
          "text": "拥有独立进程地址空间"
        },
        {
          "key": "D",
          "text": "天然并行利用多核"
        }
      ],
      "answer": "A",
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
          "text": "vfork 子进程共享父进程地址空间，且保证子进程先运行直到调用 exec 或 _exit"
        },
        {
          "key": "B",
          "text": "两者完全等价"
        },
        {
          "key": "C",
          "text": "vfork 创建的是线程"
        },
        {
          "key": "D",
          "text": "vfork 不复制 PID"
        }
      ],
      "answer": "A",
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
          "text": "阻塞"
        },
        {
          "key": "E",
          "text": "终止"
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
          "text": "多个进程把同一块物理内存映射到各自地址空间，读写不经过内核、没有数据拷贝"
        },
        {
          "key": "B",
          "text": "走网络协议栈传输"
        },
        {
          "key": "C",
          "text": "内核帮忙做了两次缓冲拷贝"
        },
        {
          "key": "D",
          "text": "数据压缩后传输"
        }
      ],
      "answer": "A",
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
          "text": "子进程退出后，父进程没有调用 wait/waitpid 回收，退出描述符一直保留"
        },
        {
          "key": "B",
          "text": "父进程先于子进程退出"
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
      "answer": "A",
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
          "text": "父进程先退出，子进程还在运行，被 1 号 init 进程收养"
        },
        {
          "key": "B",
          "text": "子进程退出后没人回收"
        },
        {
          "key": "C",
          "text": "后台运行的进程"
        },
        {
          "key": "D",
          "text": "没有终端的进程"
        }
      ],
      "answer": "A",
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
          "text": "互斥条件"
        },
        {
          "key": "B",
          "text": "请求并保持条件"
        },
        {
          "key": "C",
          "text": "不可剥夺条件"
        },
        {
          "key": "D",
          "text": "环路等待条件"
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
          "text": "写者也能并发"
        },
        {
          "key": "C",
          "text": "完全不需要同步"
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
          "text": "计数减 1；减完小于 0（或原值为 0）则阻塞等待"
        },
        {
          "key": "B",
          "text": "计数加 1 并唤醒等待者"
        },
        {
          "key": "C",
          "text": "直接唤醒所有线程"
        },
        {
          "key": "D",
          "text": "什么都不做"
        }
      ],
      "answer": "A",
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
          "text": "约等于 CPU 核数（核数+1）"
        },
        {
          "key": "B",
          "text": "核数的 5 倍"
        },
        {
          "key": "C",
          "text": "越大越好"
        },
        {
          "key": "D",
          "text": "固定 1 个"
        }
      ],
      "answer": "A",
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
          "text": "SIGKILL（9）和 SIGSTOP（19）"
        },
        {
          "key": "B",
          "text": "SIGINT（2）"
        },
        {
          "key": "C",
          "text": "SIGALRM（14）"
        },
        {
          "key": "D",
          "text": "SIGCHLD（17）"
        }
      ],
      "answer": "A",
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
          "text": "系统调用（主动）、异常/缺页、设备中断"
        },
        {
          "key": "B",
          "text": "只有系统调用一种"
        },
        {
          "key": "C",
          "text": "普通函数调用"
        },
        {
          "key": "D",
          "text": "进程切换线程时"
        }
      ],
      "answer": "A",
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
          "text": "页表项带权限位，实现读写/用户内核态内存保护"
        },
        {
          "key": "C",
          "text": "物理页可以零散分配，虚拟地址仍然连续"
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
          "text": "小于约 128K 用 brk 扩展堆，大于 128K 直接 mmap 匿名映射"
        },
        {
          "key": "B",
          "text": "全部用 brk"
        },
        {
          "key": "C",
          "text": "全部用 mmap"
        },
        {
          "key": "D",
          "text": "小块用 mmap，大块用 brk"
        }
      ],
      "answer": "A",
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
          "text": "缺页异常，内核分配物理页、填好页表后指令重新执行"
        },
        {
          "key": "B",
          "text": "立即段错误终止"
        },
        {
          "key": "C",
          "text": "编译期报错"
        },
        {
          "key": "D",
          "text": "自动跳过该访问"
        }
      ],
      "answer": "A",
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
          "text": "大文件频繁读写、进程间共享内存、硬件寄存器映射"
        },
        {
          "key": "B",
          "text": "分配几个字节的小对象"
        },
        {
          "key": "C",
          "text": "声明栈上局部变量"
        },
        {
          "key": "D",
          "text": "字符串常量存储"
        }
      ],
      "answer": "A",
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
          "text": "自旋锁获取失败就忙循环，不睡眠，临界区必须极短"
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
          "text": "自旋锁持有者不能睡眠，否则没人能释放锁导致死锁"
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
          "text": "链接时把代码直接拷进可执行文件，体积大但独立、加载快"
        },
        {
          "key": "B",
          "text": "运行时多个进程共享一份"
        },
        {
          "key": "C",
          "text": "Linux 下后缀 .so"
        },
        {
          "key": "D",
          "text": "升级库后程序自动更新"
        }
      ],
      "answer": "A",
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
          "text": "保存的是目标路径字符串，可跨文件系统"
        },
        {
          "key": "C",
          "text": "原文件删除后立刻变成死链"
        },
        {
          "key": "D",
          "text": "是一个独立的新文件副本"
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
          "text": "最紧急的事：应答/屏蔽中断、读硬件数据，全程不能睡眠"
        },
        {
          "key": "B",
          "text": "耗时的数据加工和协议解析"
        },
        {
          "key": "C",
          "text": "用户态的界面刷新"
        },
        {
          "key": "D",
          "text": "进程调度切换"
        }
      ],
      "answer": "A",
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
          "text": "原子性：操作不可被打断"
        },
        {
          "key": "B",
          "text": "可见性：一个线程的修改其他线程立刻能看到"
        },
        {
          "key": "C",
          "text": "有序性：禁止编译器/CPU 乱序重排破坏逻辑"
        },
        {
          "key": "D",
          "text": "可移植性"
        }
      ],
      "answer": [
        "A",
        "B",
        "C"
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
          "text": "break 条件"
        },
        {
          "key": "C",
          "text": "watch 条件"
        },
        {
          "key": "D",
          "text": "continue 条件"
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
          "text": "socket → bind → listen → accept"
        },
        {
          "key": "B",
          "text": "socket → connect → listen"
        },
        {
          "key": "C",
          "text": "bind → socket → accept"
        },
        {
          "key": "D",
          "text": "listen → bind → socket"
        }
      ],
      "answer": "A",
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
          "text": "两次无法确认客户端的接收能力，且网络中滞留的旧 SYN 可能让服务端错误建立空连接"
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
          "text": "三次握手是为了加密传输"
        }
      ],
      "answer": "A",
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
          "text": "服务端收到 FIN 时可能还有数据没发完，先回 ACK，等数据发完再发自己的 FIN"
        },
        {
          "key": "B",
          "text": "协议强制规定，与数据无关"
        },
        {
          "key": "C",
          "text": "四次挥手用于加密"
        },
        {
          "key": "D",
          "text": "网络延迟导致必须四次"
        }
      ],
      "answer": "A",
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
          "text": "保证最后一个 ACK 丢失时还能重发，并让旧连接的报文在网络中自然消亡"
        },
        {
          "key": "B",
          "text": "节省服务器内存"
        },
        {
          "key": "C",
          "text": "加快下次连接速度"
        },
        {
          "key": "D",
          "text": "释放端口占用"
        }
      ],
      "answer": "A",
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
          "text": "TCP 头部至少 20 字节，UDP 头部固定 8 字节"
        },
        {
          "key": "C",
          "text": "TCP 有流量控制和拥塞控制，UDP 没有"
        },
        {
          "key": "D",
          "text": "UDP 支持一对一、一对多、多对多，TCP 只能一对一"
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
          "text": "TCP 是字节流协议，没有消息边界，内核按缓冲区和 MSS 情况合并或拆分"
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
          "text": "网卡硬件故障"
        }
      ],
      "answer": "A",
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
          "text": "固定消息长度，不足补齐"
        },
        {
          "key": "B",
          "text": "用特殊分隔符标记边界（注意转义）"
        },
        {
          "key": "C",
          "text": "消息头带长度字段，即 TLV/长度+内容"
        },
        {
          "key": "D",
          "text": "单纯加大接收缓冲区"
        }
      ],
      "answer": [
        "A",
        "B",
        "C"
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
          "text": "从很小开始，每个 RTT 指数翻倍，达到慢启动阈值后改为线性增长"
        },
        {
          "key": "B",
          "text": "始终线性增长"
        },
        {
          "key": "C",
          "text": "固定不变"
        },
        {
          "key": "D",
          "text": "随机增长"
        }
      ],
      "answer": "A",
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
          "text": "32 位，128 位"
        },
        {
          "key": "B",
          "text": "64 位，128 位"
        },
        {
          "key": "C",
          "text": "32 位，64 位"
        },
        {
          "key": "D",
          "text": "48 位，96 位"
        }
      ],
      "answer": "A",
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
          "text": "192.168.1.100"
        },
        {
          "key": "B",
          "text": "8.8.8.8"
        },
        {
          "key": "C",
          "text": "1.1.1.1"
        },
        {
          "key": "D",
          "text": "202.108.22.5"
        }
      ],
      "answer": "A",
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
          "text": "第一个 '\\0'"
        },
        {
          "key": "B",
          "text": "数组声明的长度"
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
      "answer": "A",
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
          "text": "0"
        },
        {
          "key": "B",
          "text": "1"
        },
        {
          "key": "C",
          "text": "-1"
        },
        {
          "key": "D",
          "text": "正数"
        }
      ],
      "answer": "A",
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
          "text": "1"
        },
        {
          "key": "C",
          "text": "0"
        },
        {
          "key": "D",
          "text": "0x10101010"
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
          "text": "memmove，它内部判断方向保证重叠安全"
        },
        {
          "key": "B",
          "text": "memcpy，它自动处理重叠"
        },
        {
          "key": "C",
          "text": "strcpy"
        },
        {
          "key": "D",
          "text": "memset"
        }
      ],
      "answer": "A",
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
          "text": "先发校验位"
        },
        {
          "key": "D",
          "text": "随机顺序"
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
          "text": "每秒传输 115200 个字节"
        },
        {
          "key": "C",
          "text": "主频 115200Hz"
        },
        {
          "key": "D",
          "text": "每秒 115200 帧"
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
          "text": "差分信号传输，抗共模干扰能力强"
        },
        {
          "key": "B",
          "text": "传输距离可达上千米"
        },
        {
          "key": "C",
          "text": "总线上可挂多个收发器，支持多设备"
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
          "text": "SDA 数据线和 SCL 时钟线"
        },
        {
          "key": "B",
          "text": "MOSI 和 MISO"
        },
        {
          "key": "C",
          "text": "TX 和 RX"
        },
        {
          "key": "D",
          "text": "SCLK 和 CS"
        }
      ],
      "answer": "A",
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
          "text": "SCL 为高电平时，SDA 由高电平向低电平跳变"
        },
        {
          "key": "B",
          "text": "SCL 为低时 SDA 跳变"
        },
        {
          "key": "C",
          "text": "SDA 由低变高"
        },
        {
          "key": "D",
          "text": "两根线同时拉低"
        }
      ],
      "answer": "A",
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
          "text": "接收方把 SDA 拉低表示应答，保持高电平表示 NACK"
        },
        {
          "key": "B",
          "text": "发送方主动拉高 SDA"
        },
        {
          "key": "C",
          "text": "SCL 上产生负脉冲"
        },
        {
          "key": "D",
          "text": "不需要应答"
        }
      ],
      "answer": "A",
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
          "text": "MOSI 主出从入"
        },
        {
          "key": "B",
          "text": "MISO 主入从出"
        },
        {
          "key": "C",
          "text": "SCLK 串行时钟"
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
          "text": "CPOL=1，CPHA=0"
        },
        {
          "key": "C",
          "text": "CPOL=0，CPHA=1"
        },
        {
          "key": "D",
          "text": "CPOL=1，CPHA=1"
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
          "text": "发送一个地址字节让从机比对"
        },
        {
          "key": "C",
          "text": "广播时钟信号"
        },
        {
          "key": "D",
          "text": "修改 MISO 电平"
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
          "text": "IIC 半双工，SPI 全双工"
        },
        {
          "key": "B",
          "text": "IIC 有应答机制，SPI 没有"
        },
        {
          "key": "C",
          "text": "SPI 时钟和速率通常更高"
        },
        {
          "key": "D",
          "text": "IIC 只占两根引脚，节省 IO"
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
          "text": "CRC 错误"
        },
        {
          "key": "B",
          "text": "位错误"
        },
        {
          "key": "C",
          "text": "应答 ACK 错误"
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
          "text": "SRAM 不需刷新、速度快、成本高，常用于片内 RAM 和 Cache"
        },
        {
          "key": "B",
          "text": "DRAM 不需要刷新，靠电容永久保存"
        },
        {
          "key": "C",
          "text": "SRAM 容量大、价格便宜，做主存"
        },
        {
          "key": "D",
          "text": "两者都需要时钟同步刷新"
        }
      ],
      "answer": "A",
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
          "text": "RAM"
        },
        {
          "key": "B",
          "text": "ROM"
        },
        {
          "key": "C",
          "text": "Flash"
        },
        {
          "key": "D",
          "text": "EEPROM"
        }
      ],
      "answer": "A",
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
          "text": "支持 XIP 片上直接取指，随机读快，容量小、单位成本高"
        },
        {
          "key": "B",
          "text": "容量大、便宜，CPU 可直接在上面运行代码"
        },
        {
          "key": "C",
          "text": "不需要擦除就能按字节改写"
        },
        {
          "key": "D",
          "text": "完全不能擦写"
        }
      ],
      "answer": "A",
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
          "text": "寄存器 > Cache > 主存 > 外存"
        },
        {
          "key": "B",
          "text": "Cache > 寄存器 > 外存"
        },
        {
          "key": "C",
          "text": "硬盘 > RAM > Cache"
        },
        {
          "key": "D",
          "text": "主存 > 寄存器 > Cache"
        }
      ],
      "answer": "A",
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
          "text": "指令不等长、数量庞大复杂"
        },
        {
          "key": "C",
          "text": "x86 是典型 RISC"
        },
        {
          "key": "D",
          "text": "RISC 不支持流水线"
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
          "text": "数据冒险，可用旁路转发（forwarding）或插入停顿解决"
        },
        {
          "key": "B",
          "text": "结构冒险，资源冲突"
        },
        {
          "key": "C",
          "text": "控制冒险，分支跳转引起"
        },
        {
          "key": "D",
          "text": "不是冒险，流水线自动处理"
        }
      ],
      "answer": "A",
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
          "text": "异常来自外部，中断来自内部"
        },
        {
          "key": "C",
          "text": "两者完全相同"
        },
        {
          "key": "D",
          "text": "中断不能被屏蔽"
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
          "text": "睡眠或任何可能阻塞的操作"
        },
        {
          "key": "B",
          "text": "调用可能引起睡眠的信号量、mutex"
        },
        {
          "key": "C",
          "text": "耗时的数据处理，应推给底半部"
        },
        {
          "key": "D",
          "text": "调用可能睡眠的 malloc/kmalloc（非原子标志）"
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
          "text": "kmalloc 物理和虚拟地址都连续、大小受限、速度快，用于一般内核对象"
        },
        {
          "key": "B",
          "text": "vmalloc 保证物理地址连续，适合 DMA"
        },
        {
          "key": "C",
          "text": "kmalloc 可以申请任意大小且无上限"
        },
        {
          "key": "D",
          "text": "DMA 缓冲区应该用 vmalloc"
        }
      ],
      "answer": "A",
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
          "text": "内存与设备绑定，驱动 detach/卸载时内核自动释放，防止泄漏"
        },
        {
          "key": "B",
          "text": "分配的内存永远不需要释放且不占空间"
        },
        {
          "key": "C",
          "text": "可以分配超过物理内存的空间"
        },
        {
          "key": "D",
          "text": "分配速度比 kzalloc 快很多"
        }
      ],
      "answer": "A",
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
          "text": "初始化时钟、关看门狗和中断、初始化 SDRAM、重定位自身"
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
          "text": "运行应用程序"
        }
      ],
      "answer": "A",
      "explanation": "第一阶段用汇编写最底层硬件初始化，把自己搬到 SDRAM 重定位；第二阶段（C 代码）初始化外设、把内核镜像和设备树读到内存、传参后调用内核。\n\n完整启动链：iROM/Boot ROM → U-Boot → Linux 内核 + 设备树 → 挂载根文件系统 → 用户空间。"
    }
  ]
};