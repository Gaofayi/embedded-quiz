window.QUESTION_DATA = {
  "meta": {
    "version": "1.2.0",
    "title": "嵌入式/Linux驱动刷题册",
    "updatedAt": "2026-12-09"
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
          "text": "`p` 本身是常量指针，不能再指向别的变量，但可以修改它所指向的数据"
        },
        {
          "key": "B",
          "text": "该声明语法错误，编译不通过"
        },
        {
          "key": "C",
          "text": "`p` 指向的 `int` 数据是常量，不能通过 `p` 修改数据，但 `p` 可以改指向"
        },
        {
          "key": "D",
          "text": "`p` 和它指向的数据都不可修改"
        }
      ],
      "answer": "A",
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
          "text": "使用 `mutex_lock()` 获取互斥锁"
        },
        {
          "key": "C",
          "text": "调用 `schedule()` 主动让出 CPU"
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
          "text": "goto"
        },
        {
          "key": "B",
          "text": "break"
        },
        {
          "key": "C",
          "text": "continue"
        },
        {
          "key": "D",
          "text": "return"
        }
      ],
      "answer": "C",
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
          "text": "等价于内存屏障，能阻止 CPU 对指令重排序"
        },
        {
          "key": "B",
          "text": "保证 `v++` 这类操作的原子性"
        },
        {
          "key": "C",
          "text": "适合修饰硬件寄存器映射变量"
        },
        {
          "key": "D",
          "text": "保证每次访问都从内存/寄存器重新读取，不缓存到寄存器"
        }
      ],
      "answer": [
        "C",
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
          "text": "16"
        },
        {
          "key": "C",
          "text": "12"
        },
        {
          "key": "D",
          "text": "8"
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
          "text": "20"
        },
        {
          "key": "B",
          "text": "32"
        },
        {
          "key": "C",
          "text": "24"
        },
        {
          "key": "D",
          "text": "8"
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
          "text": "0x00"
        },
        {
          "key": "B",
          "text": "0x10"
        },
        {
          "key": "C",
          "text": "0x02"
        },
        {
          "key": "D",
          "text": "0x01"
        }
      ],
      "answer": "C",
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
          "text": "0"
        },
        {
          "key": "B",
          "text": "5"
        },
        {
          "key": "C",
          "text": "4"
        },
        {
          "key": "D",
          "text": "6"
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
          "text": "都是 int"
        },
        {
          "key": "B",
          "text": "都是 int*"
        },
        {
          "key": "C",
          "text": "a 是 int*，b 是 int"
        },
        {
          "key": "D",
          "text": "编译错误"
        }
      ],
      "answer": "C",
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
          "text": "不能通过 p 修改它所指向的数据"
        },
        {
          "key": "B",
          "text": "p 可以改指向，只是数据只读"
        },
        {
          "key": "C",
          "text": "被指向的那个变量本身一定是常量，任何方式都改不了"
        },
        {
          "key": "D",
          "text": "p 本身不能再改指向别的变量"
        }
      ],
      "answer": [
        "A",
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
          "text": "只有警告，不影响运行"
        },
        {
          "key": "B",
          "text": "编译器自动合并成一个定义"
        },
        {
          "key": "C",
          "text": "正常工作，a 只初始化一次"
        },
        {
          "key": "D",
          "text": "链接报错 multiple definition"
        }
      ],
      "answer": "D",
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
          "text": "10，6"
        },
        {
          "key": "B",
          "text": "6，5"
        },
        {
          "key": "C",
          "text": "10，5"
        },
        {
          "key": "D",
          "text": "5，10"
        }
      ],
      "answer": "C",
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
          "text": "编译错误"
        },
        {
          "key": "D",
          "text": "2,3"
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
          "text": "取决于 int 大小"
        },
        {
          "key": "B",
          "text": "8"
        },
        {
          "key": "C",
          "text": "1"
        },
        {
          "key": "D",
          "text": "4"
        }
      ],
      "answer": "D",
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
          "text": "case 没有 break 会穿透，继续执行后续 case 的语句"
        },
        {
          "key": "C",
          "text": "case 后面必须是整型常量，不能是运行期变量"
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
          "text": "5"
        },
        {
          "key": "B",
          "text": "3"
        },
        {
          "key": "C",
          "text": "未定义"
        },
        {
          "key": "D",
          "text": "4"
        }
      ],
      "answer": "B",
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
          "text": "5"
        },
        {
          "key": "B",
          "text": "3"
        },
        {
          "key": "C",
          "text": "2"
        },
        {
          "key": "D",
          "text": "4"
        }
      ],
      "answer": "B",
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
          "text": "后置不需要临时对象，直接返回引用"
        },
        {
          "key": "B",
          "text": "内置类型几乎无差别；C++ 自定义类型（迭代器）前置更高效"
        },
        {
          "key": "C",
          "text": "后置永远比前置快"
        },
        {
          "key": "D",
          "text": "两者在任何情况下完全等价"
        }
      ],
      "answer": "B",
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
          "text": "C 语言不支持自增运算符"
        },
        {
          "key": "D",
          "text": "i++ 返回的是保存旧值的临时副本（右值），不能被赋值"
        }
      ],
      "answer": "D",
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
          "text": "函数内可用块级 extern 声明重新引用全局变量"
        },
        {
          "key": "C",
          "text": "同名本身属于语法错误，编译不通过"
        },
        {
          "key": "D",
          "text": "函数内局部变量会屏蔽同名全局变量，默认操作的是局部变量"
        }
      ],
      "answer": [
        "B",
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
          "text": "运行时段错误，字符串常量位于只读存储区"
        },
        {
          "key": "B",
          "text": "编译器静默忽略修改"
        },
        {
          "key": "C",
          "text": "编译期直接报错"
        },
        {
          "key": "D",
          "text": "正常修改为 Wello"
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
          "text": "栈走一级缓存速度快，堆走二级缓存相对慢且易产生碎片"
        },
        {
          "key": "B",
          "text": "栈向低地址增长，堆向高地址增长"
        },
        {
          "key": "C",
          "text": "栈由系统自动分配释放，堆由程序员手动 malloc / free"
        },
        {
          "key": "D",
          "text": "栈空间小且连续，堆空间大但空闲块以链表管理、不连续"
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
          "text": "堆"
        },
        {
          "key": "B",
          "text": "栈"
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
          "text": "随机顺序"
        },
        {
          "key": "B",
          "text": "从左到右"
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
          "text": "寄存器访问速度比内存慢"
        },
        {
          "key": "B",
          "text": "寄存器数量有限；栈支持嵌套/递归层层保存现场，返回时按栈帧自动恢复"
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
      "answer": "B",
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
          "text": "内存分配在栈上"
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
          "text": "按元素个数×单元大小传参，并自动把内存清零"
        }
      ],
      "answer": "D",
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
          "text": "直接失败返回 NULL，原数据丢失"
        },
        {
          "key": "D",
          "text": "另找一块足够大的新区域，拷贝旧数据，自动释放旧块"
        }
      ],
      "answer": "D",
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
          "text": "strcat"
        },
        {
          "key": "B",
          "text": "strncpy"
        },
        {
          "key": "C",
          "text": "gets"
        },
        {
          "key": "D",
          "text": "strcpy"
        }
      ],
      "answer": [
        "A",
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
          "text": "1GB"
        },
        {
          "key": "B",
          "text": "2MB"
        },
        {
          "key": "C",
          "text": "64KB"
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
          "text": "对齐的数据一个总线周期就能读完，访问效率高"
        },
        {
          "key": "B",
          "text": "对齐避免一个数据跨两个总线字、需要拼接读取"
        },
        {
          "key": "C",
          "text": "部分架构（如早期 ARM）非对齐访问会触发 fault 异常"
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
          "text": "8"
        },
        {
          "key": "C",
          "text": "4"
        },
        {
          "key": "D",
          "text": "0"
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
          "text": "(int *) p(int, int)"
        },
        {
          "key": "D",
          "text": "int *func(int, int)"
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
          "text": "后者是指针，指向含 4 个 int 的数组，步长 16 字节"
        },
        {
          "key": "D",
          "text": "两者声明完全等价"
        }
      ],
      "answer": [
        "A",
        "C"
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
          "text": "指针声明时加了 const 修饰"
        },
        {
          "key": "C",
          "text": "free 之后没有置 NULL，继续解引用"
        },
        {
          "key": "D",
          "text": "函数返回局部变量的地址，栈帧已销毁"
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
          "text": "指针本身的指向不能改，指向的内容可以改"
        },
        {
          "key": "B",
          "text": "语法错误，const 不能放在这里"
        },
        {
          "key": "C",
          "text": "指向的内容不能改，指针可以改指向"
        },
        {
          "key": "D",
          "text": "指向和内容都不能改"
        }
      ],
      "answer": "A",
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
          "text": "8，8"
        },
        {
          "key": "C",
          "text": "400，8"
        },
        {
          "key": "D",
          "text": "100，8"
        }
      ],
      "answer": "C",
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
          "text": "语法合法，等价于 *(p-1)，向前寻址一个元素"
        },
        {
          "key": "B",
          "text": "运行一定段错误"
        },
        {
          "key": "C",
          "text": "编译器直接报错，下标不能为负"
        },
        {
          "key": "D",
          "text": "自动取绝对值变成 p[1]"
        }
      ],
      "answer": "A",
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
          "text": "两者之间相隔的元素个数"
        },
        {
          "key": "B",
          "text": "两个指针的地址之和"
        },
        {
          "key": "C",
          "text": "没有意义，编译报错"
        },
        {
          "key": "D",
          "text": "两个地址相差的字节数"
        }
      ],
      "answer": "A",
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
          "text": "8"
        },
        {
          "key": "C",
          "text": "400"
        },
        {
          "key": "D",
          "text": "4"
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
          "text": "传 int 变量"
        },
        {
          "key": "B",
          "text": "传结构体值副本"
        },
        {
          "key": "C",
          "text": "传二级指针（指针的地址）"
        },
        {
          "key": "D",
          "text": "传一级指针"
        }
      ],
      "answer": "C",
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
          "text": "6"
        },
        {
          "key": "B",
          "text": "11"
        },
        {
          "key": "C",
          "text": "36"
        },
        {
          "key": "D",
          "text": "30"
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
          "text": "define 常量在预处理后消失，不占运行期内存"
        },
        {
          "key": "B",
          "text": "define 在预处理期做文本替换，没有类型检查"
        },
        {
          "key": "C",
          "text": "const 变量可在调试器中查看，define 无法调试"
        },
        {
          "key": "D",
          "text": "const 变量有明确类型，编译器做类型检查"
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
          "text": "随机选择路径"
        },
        {
          "key": "C",
          "text": "先搜索当前文件所在目录"
        },
        {
          "key": "D",
          "text": "先搜索桌面"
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
          "text": "汇编 → 编译 → 预处理 → 链接"
        },
        {
          "key": "B",
          "text": "预处理 → 编译 → 汇编 → 链接"
        },
        {
          "key": "C",
          "text": "预处理 → 链接 → 编译 → 汇编"
        },
        {
          "key": "D",
          "text": "编译 → 预处理 → 链接 → 汇编"
        }
      ],
      "answer": "B",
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
          "text": "25，6"
        },
        {
          "key": "C",
          "text": "30，7"
        },
        {
          "key": "D",
          "text": "25，7"
        }
      ],
      "answer": "C",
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
          "text": "编译错误"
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
          "text": "hello 变量名"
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
          "text": "x + 1"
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
          "text": "字符串 \"x1\""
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
          "text": "求整个结构体大小"
        },
        {
          "key": "B",
          "text": "执行一次空指针访问"
        },
        {
          "key": "C",
          "text": "求字段在结构体中的字节偏移量"
        },
        {
          "key": "D",
          "text": "求字段自身的大小"
        }
      ],
      "answer": "C",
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
          "text": "宏在预处理期文本替换，没有类型检查"
        },
        {
          "key": "C",
          "text": "内联函数是真正的函数，编译期做类型检查"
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
          "text": "语法不允许，编译报错"
        },
        {
          "key": "C",
          "text": "会导致链接器找不到符号"
        },
        {
          "key": "D",
          "text": "static 变量不能有初始值"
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
          "text": "程序立即崩溃"
        },
        {
          "key": "D",
          "text": "编译期直接报错"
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
          "text": "虚函数无法被重写"
        },
        {
          "key": "B",
          "text": "C++ 语法禁止普通类使用虚函数"
        },
        {
          "key": "C",
          "text": "虚函数需要虚表和虚表指针，带来空间与间接调用开销，不被继承时纯属浪费"
        },
        {
          "key": "D",
          "text": "虚函数会导致对象无法创建"
        }
      ],
      "answer": "C",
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
          "text": "函数名不同但参数相同"
        },
        {
          "key": "C",
          "text": "运行期根据对象类型决定"
        },
        {
          "key": "D",
          "text": "子类重新实现父类的虚函数"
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
          "text": "子类重写虚函数时，虚表中对应条目被替换为子类函数地址"
        },
        {
          "key": "C",
          "text": "调用虚函数时通过虚表间接寻址，运行期才确定目标函数"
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
          "text": "析构函数"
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
          "text": "移动构造函数"
        }
      ],
      "answer": "A",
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
          "text": "虚析构函数"
        },
        {
          "key": "C",
          "text": "拷贝构造函数"
        },
        {
          "key": "D",
          "text": "拷贝赋值运算符"
        }
      ],
      "answer": "B",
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
          "text": "返回后用户仍需遍历全部 fd 找就绪项"
        },
        {
          "key": "B",
          "text": "每次调用都要把 fd 集合从用户态拷贝到内核态并线性遍历"
        },
        {
          "key": "C",
          "text": "无法监听任何 socket 描述符"
        },
        {
          "key": "D",
          "text": "fd 数量有 1024 上限"
        }
      ],
      "answer": "C",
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
          "text": "父子进程共用同一个 PID"
        },
        {
          "key": "C",
          "text": "采用写时复制（COW），先共享页表和物理页，任一方写入时才复制该页"
        },
        {
          "key": "D",
          "text": "子进程不继承任何父进程内存"
        }
      ],
      "answer": "C",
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
          "text": "不需要子进程退出就能返回退出码"
        },
        {
          "key": "B",
          "text": "可以替代 fork 创建进程"
        },
        {
          "key": "C",
          "text": "只能等待第一个子进程"
        },
        {
          "key": "D",
          "text": "可以指定等待某个 pid，并用 WNOHANG 实现非阻塞轮询"
        }
      ],
      "answer": "D",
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
          "text": "文件最后一个字符"
        },
        {
          "key": "B",
          "text": "0"
        },
        {
          "key": "C",
          "text": "文件总字节数"
        },
        {
          "key": "D",
          "text": "文件描述符编号"
        }
      ],
      "answer": "C",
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
          "text": "继承"
        },
        {
          "key": "B",
          "text": "抽象"
        },
        {
          "key": "C",
          "text": "多态"
        },
        {
          "key": "D",
          "text": "封装"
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
          "text": "只有 public 继承才能访问"
        },
        {
          "key": "B",
          "text": "加 virtual 关键字就能访问"
        },
        {
          "key": "C",
          "text": "不能，private 对子类不可见，可通过 protected/友元开放"
        },
        {
          "key": "D",
          "text": "能，子类拥有全部基类成员"
        }
      ],
      "answer": "C",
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
          "text": "指针自动置空"
        },
        {
          "key": "D",
          "text": "编译报错"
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
          "text": "静态成员函数"
        },
        {
          "key": "B",
          "text": "友元函数"
        },
        {
          "key": "C",
          "text": "普通非成员函数"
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
          "text": "哈希表，平均 O(1)"
        },
        {
          "key": "B",
          "text": "红黑树，查找 O(log n)"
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
          "text": "只有 begin 失效"
        },
        {
          "key": "C",
          "text": "全部失效，指向的旧内存已被释放"
        },
        {
          "key": "D",
          "text": "全部继续有效"
        }
      ],
      "answer": "C",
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
          "text": "map 底层红黑树，key 有序，增删查 O(log n)"
        },
        {
          "key": "C",
          "text": "map 允许插入重复的 key"
        },
        {
          "key": "D",
          "text": "unordered_map 底层哈希表，平均 O(1)，遍历无序"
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
          "text": "双向链表"
        },
        {
          "key": "C",
          "text": "单链表"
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
          "text": "遍历到 NULL 即可判断"
        },
        {
          "key": "B",
          "text": "快慢指针（Floyd 判圈），快指针走 2 步慢指针走 1 步，相遇即有环"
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
      "answer": "B",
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
          "text": "二分查找，O(n log n)"
        },
        {
          "key": "C",
          "text": "排序后双指针，O(n log n)"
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
          "text": "单个哈希表，O(n)"
        },
        {
          "key": "B",
          "text": "排序后固定一个数，再用左右双指针，O(n²)"
        },
        {
          "key": "C",
          "text": "三重循环，O(n³)"
        },
        {
          "key": "D",
          "text": "递归枚举，O(2ⁿ)"
        }
      ],
      "answer": "B",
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
          "text": "O(n²)"
        },
        {
          "key": "B",
          "text": "O(log n)"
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
          "text": "排序后取最大元素"
        },
        {
          "key": "B",
          "text": "把所有正数累加"
        },
        {
          "key": "C",
          "text": "全部元素求和"
        },
        {
          "key": "D",
          "text": "每步在「从当前元素重新开始」和「接上前面的最大和」之间取较大值"
        }
      ],
      "answer": "D",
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
          "text": "堆排序"
        },
        {
          "key": "C",
          "text": "冒泡排序"
        },
        {
          "key": "D",
          "text": "归并排序"
        }
      ],
      "answer": [
        "A",
        "B",
        "D"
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
          "text": "选择排序"
        },
        {
          "key": "C",
          "text": "堆排序"
        },
        {
          "key": "D",
          "text": "快速排序"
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
          "text": "左 → 右 → 根"
        },
        {
          "key": "C",
          "text": "左 → 根 → 右"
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
          "text": "数据量足够大即可"
        },
        {
          "key": "B",
          "text": "必须用链表存储"
        },
        {
          "key": "C",
          "text": "数据可以无序"
        },
        {
          "key": "D",
          "text": "数据有序且支持 O(1) 随机访问（数组）"
        }
      ],
      "answer": "D",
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
          "text": "O(n)"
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
          "text": "O(1)"
        }
      ],
      "answer": "D",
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
          "text": "全部相等且逆序"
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
          "text": "选基准两侧交换"
        },
        {
          "key": "C",
          "text": "递归分治再合并"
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
          "text": "最小值到了中间"
        },
        {
          "key": "B",
          "text": "数组逆序"
        },
        {
          "key": "C",
          "text": "当前未排序部分的最大值被交换到末尾"
        },
        {
          "key": "D",
          "text": "整个数组立即有序"
        }
      ],
      "answer": "C",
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
          "text": "随机选择基准"
        },
        {
          "key": "C",
          "text": "每次选到的基准都是当前最大或最小值，分区极不均衡"
        },
        {
          "key": "D",
          "text": "三数取中选基准"
        }
      ],
      "answer": "C",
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
          "text": "二分插入元素"
        },
        {
          "key": "B",
          "text": "构建堆"
        },
        {
          "key": "C",
          "text": "在未排序部分找最小值，与当前位置交换"
        },
        {
          "key": "D",
          "text": "相邻元素两两交换"
        }
      ],
      "answer": "C",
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
          "text": "链表，O(n²)"
        },
        {
          "key": "B",
          "text": "用数组表示的完全二叉树（大顶堆），O(n log n) 且 O(1) 辅助空间"
        },
        {
          "key": "C",
          "text": "栈，O(n log n)"
        },
        {
          "key": "D",
          "text": "哈希表，O(n)"
        }
      ],
      "answer": "B",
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
          "text": "不稳定"
        },
        {
          "key": "C",
          "text": "最坏 O(n²)"
        },
        {
          "key": "D",
          "text": "原地排序，O(1) 空间"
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
          "text": "rear == front"
        },
        {
          "key": "B",
          "text": "(rear + 1) % n == front"
        },
        {
          "key": "C",
          "text": "front == 0"
        },
        {
          "key": "D",
          "text": "rear == n"
        }
      ],
      "answer": "B",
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
          "text": "rear - front"
        },
        {
          "key": "B",
          "text": "rear + front"
        },
        {
          "key": "C",
          "text": "(rear - front + n) % n"
        },
        {
          "key": "D",
          "text": "n"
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
          "text": "先进先出 FIFO"
        },
        {
          "key": "B",
          "text": "按优先级出"
        },
        {
          "key": "C",
          "text": "随机访问"
        },
        {
          "key": "D",
          "text": "后进先出 LIFO"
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
          "text": "容量固定不可扩"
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
          "text": "队头和队尾都可以进行插入和删除"
        }
      ],
      "answer": "D",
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
          "text": "层序"
        },
        {
          "key": "B",
          "text": "随机顺序"
        },
        {
          "key": "C",
          "text": "逆序"
        },
        {
          "key": "D",
          "text": "按 key 升序排列的有序序列"
        }
      ],
      "answer": "D",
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
          "text": "查找稳定在 O(log n)"
        },
        {
          "key": "B",
          "text": "插入/删除后可能需要单旋或双旋恢复平衡"
        },
        {
          "key": "C",
          "text": "左右子树本身也都是 AVL 树"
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
          "text": "所有资源都独有"
        },
        {
          "key": "B",
          "text": "共享地址空间、全局变量、文件描述符；各自独有栈和寄存器上下文"
        },
        {
          "key": "C",
          "text": "全局变量独有，栈共享"
        },
        {
          "key": "D",
          "text": "连栈都共享"
        }
      ],
      "answer": "B",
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
          "text": "天然并行利用多核"
        },
        {
          "key": "B",
          "text": "由内核抢占式调度"
        },
        {
          "key": "C",
          "text": "用户态协作式调度，没有内核态切换开销，非抢占，上下文切换极快"
        },
        {
          "key": "D",
          "text": "拥有独立进程地址空间"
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
          "text": "vfork 创建的是线程"
        },
        {
          "key": "B",
          "text": "vfork 子进程共享父进程地址空间，且保证子进程先运行直到调用 exec 或 _exit"
        },
        {
          "key": "C",
          "text": "vfork 不复制 PID"
        },
        {
          "key": "D",
          "text": "两者完全等价"
        }
      ],
      "answer": "B",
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
          "text": "就绪"
        },
        {
          "key": "B",
          "text": "终止"
        },
        {
          "key": "C",
          "text": "阻塞"
        },
        {
          "key": "D",
          "text": "执行"
        },
        {
          "key": "E",
          "text": "创建"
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
          "text": "多个进程把同一块物理内存映射到各自地址空间，读写不经过内核、没有数据拷贝"
        },
        {
          "key": "C",
          "text": "走网络协议栈传输"
        },
        {
          "key": "D",
          "text": "内核帮忙做了两次缓冲拷贝"
        }
      ],
      "answer": "B",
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
          "text": "进程被 SIGKILL 杀死"
        },
        {
          "key": "C",
          "text": "父进程先于子进程退出"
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
          "text": "后台运行的进程"
        },
        {
          "key": "B",
          "text": "子进程退出后没人回收"
        },
        {
          "key": "C",
          "text": "没有终端的进程"
        },
        {
          "key": "D",
          "text": "父进程先退出，子进程还在运行，被 1 号 init 进程收养"
        }
      ],
      "answer": "D",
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
          "text": "不可剥夺条件"
        },
        {
          "key": "B",
          "text": "环路等待条件"
        },
        {
          "key": "C",
          "text": "请求并保持条件"
        },
        {
          "key": "D",
          "text": "互斥条件"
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
          "text": "加锁会导致单核死锁所以不能加"
        },
        {
          "key": "C",
          "text": "不需要，单核不存在真正并行"
        },
        {
          "key": "D",
          "text": "只有中断里才需要"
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
          "text": "任何场景都比互斥锁快"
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
          "text": "多个读者可以并发持有，写者独占，读多写少场景并发度高"
        }
      ],
      "answer": "D",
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
          "text": "直接唤醒所有线程"
        },
        {
          "key": "C",
          "text": "什么都不做"
        },
        {
          "key": "D",
          "text": "计数加 1 并唤醒等待者"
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
          "text": "核数的 5 倍"
        },
        {
          "key": "B",
          "text": "约等于 CPU 核数（核数+1）"
        },
        {
          "key": "C",
          "text": "固定 1 个"
        },
        {
          "key": "D",
          "text": "越大越好"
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
          "text": "可以直接用阻塞读，语义和 LT 一样"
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
          "text": "状态变化时只通知一次，必须循环读到 EAGAIN 才算读干净"
        }
      ],
      "answer": [
        "B",
        "C",
        "D"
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
          "text": "SIGCHLD（17）"
        },
        {
          "key": "C",
          "text": "SIGALRM（14）"
        },
        {
          "key": "D",
          "text": "SIGINT（2）"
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
          "text": "只有系统调用一种"
        },
        {
          "key": "B",
          "text": "普通函数调用"
        },
        {
          "key": "C",
          "text": "进程切换线程时"
        },
        {
          "key": "D",
          "text": "系统调用（主动）、异常/缺页、设备中断"
        }
      ],
      "answer": "D",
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
          "text": "页表项带权限位，实现读写/用户内核态内存保护"
        },
        {
          "key": "B",
          "text": "物理页可以零散分配，虚拟地址仍然连续"
        },
        {
          "key": "C",
          "text": "每个进程独占完整虚拟地址空间，物理内存不够也能跑"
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
          "text": "全部用 mmap"
        },
        {
          "key": "B",
          "text": "小于约 128K 用 brk 扩展堆，大于 128K 直接 mmap 匿名映射"
        },
        {
          "key": "C",
          "text": "全部用 brk"
        },
        {
          "key": "D",
          "text": "小块用 mmap，大块用 brk"
        }
      ],
      "answer": "B",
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
          "text": "缺页异常，内核分配物理页、填好页表后指令重新执行"
        },
        {
          "key": "C",
          "text": "立即段错误终止"
        },
        {
          "key": "D",
          "text": "编译期报错"
        }
      ],
      "answer": "B",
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
          "text": "字符串常量存储"
        },
        {
          "key": "B",
          "text": "声明栈上局部变量"
        },
        {
          "key": "C",
          "text": "分配几个字节的小对象"
        },
        {
          "key": "D",
          "text": "大文件频繁读写、进程间共享内存、硬件寄存器映射"
        }
      ],
      "answer": "D",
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
          "text": "中断上下文不能睡眠，只能用自旋锁且要先关本地中断"
        },
        {
          "key": "C",
          "text": "信号量获取失败会挂起睡眠，CPU 可执行别的任务"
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
          "text": "Linux 下后缀 .so"
        },
        {
          "key": "B",
          "text": "运行时多个进程共享一份"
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
          "text": "是一个独立的新文件副本"
        },
        {
          "key": "B",
          "text": "原文件删除后立刻变成死链"
        },
        {
          "key": "C",
          "text": "与原文件共享同一个 inode，不能跨文件系统，一般不能链接目录"
        },
        {
          "key": "D",
          "text": "保存的是目标路径字符串，可跨文件系统"
        }
      ],
      "answer": "C",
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
          "text": "用户态的界面刷新"
        },
        {
          "key": "B",
          "text": "进程调度切换"
        },
        {
          "key": "C",
          "text": "最紧急的事：应答/屏蔽中断、读硬件数据，全程不能睡眠"
        },
        {
          "key": "D",
          "text": "耗时的数据加工和协议解析"
        }
      ],
      "answer": "C",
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
          "text": "break 条件"
        },
        {
          "key": "B",
          "text": "continue 条件"
        },
        {
          "key": "C",
          "text": "watch 条件"
        },
        {
          "key": "D",
          "text": "break 行号 if 条件，例如 break 20 if i==100"
        }
      ],
      "answer": "D",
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
          "text": "socket → connect → listen"
        },
        {
          "key": "B",
          "text": "bind → socket → accept"
        },
        {
          "key": "C",
          "text": "socket → bind → listen → accept"
        },
        {
          "key": "D",
          "text": "listen → bind → socket"
        }
      ],
      "answer": "C",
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
          "text": "三次握手是为了加密传输"
        },
        {
          "key": "C",
          "text": "三次握手只是历史习惯，没有实际作用"
        },
        {
          "key": "D",
          "text": "两次握手速度更快，完全可以替代"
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
          "text": "四次挥手用于加密"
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
          "text": "协议强制规定，与数据无关"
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
          "text": "保证最后一个 ACK 丢失时还能重发，并让旧连接的报文在网络中自然消亡"
        },
        {
          "key": "B",
          "text": "释放端口占用"
        },
        {
          "key": "C",
          "text": "加快下次连接速度"
        },
        {
          "key": "D",
          "text": "节省服务器内存"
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
          "text": "TCP 有流量控制和拥塞控制，UDP 没有"
        },
        {
          "key": "B",
          "text": "TCP 面向连接、可靠；UDP 无连接、尽最大努力交付"
        },
        {
          "key": "C",
          "text": "TCP 头部至少 20 字节，UDP 头部固定 8 字节"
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
          "text": "网络发生丢包"
        },
        {
          "key": "B",
          "text": "TCP 是字节流协议，没有消息边界，内核按缓冲区和 MSS 情况合并或拆分"
        },
        {
          "key": "C",
          "text": "网卡硬件故障"
        },
        {
          "key": "D",
          "text": "客户端代码错误"
        }
      ],
      "answer": "B",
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
          "text": "单纯加大接收缓冲区"
        },
        {
          "key": "C",
          "text": "用特殊分隔符标记边界（注意转义）"
        },
        {
          "key": "D",
          "text": "消息头带长度字段，即 TLV/长度+内容"
        }
      ],
      "answer": [
        "A",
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
          "text": "固件文件完整下载"
        },
        {
          "key": "B",
          "text": "实时音视频、DNS 查询、局域网广播，容忍少量丢包、追求低延迟"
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
      "answer": "B",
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
          "text": "随机增长"
        },
        {
          "key": "C",
          "text": "始终线性增长"
        },
        {
          "key": "D",
          "text": "固定不变"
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
          "text": "把大端转小端"
        },
        {
          "key": "C",
          "text": "转换 32 位整数"
        },
        {
          "key": "D",
          "text": "network to host short"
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
          "text": "32 位，64 位"
        },
        {
          "key": "C",
          "text": "64 位，128 位"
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
          "text": "1.1.1.1"
        },
        {
          "key": "B",
          "text": "8.8.8.8"
        },
        {
          "key": "C",
          "text": "192.168.1.100"
        },
        {
          "key": "D",
          "text": "202.108.22.5"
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
          "text": "第一个 '\\0'"
        },
        {
          "key": "B",
          "text": "数组声明的长度"
        },
        {
          "key": "C",
          "text": "换行符"
        },
        {
          "key": "D",
          "text": "空格"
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
          "text": "-1"
        },
        {
          "key": "C",
          "text": "正数"
        },
        {
          "key": "D",
          "text": "1"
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
          "text": "1"
        },
        {
          "key": "B",
          "text": "0x01010101（每个字节都被写成 0x01）"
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
      "answer": "B",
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
          "text": "先发校验位"
        },
        {
          "key": "B",
          "text": "从最低位 LSB 开始"
        },
        {
          "key": "C",
          "text": "从最高位 MSB 开始"
        },
        {
          "key": "D",
          "text": "随机顺序"
        }
      ],
      "answer": "B",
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
          "text": "主频 115200Hz"
        },
        {
          "key": "B",
          "text": "每秒 115200 帧"
        },
        {
          "key": "C",
          "text": "每秒传输 115200 个字节"
        },
        {
          "key": "D",
          "text": "每秒传输 115200 个二进制位"
        }
      ],
      "answer": "D",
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
          "text": "严格一对一，不能扩展"
        },
        {
          "key": "B",
          "text": "差分信号传输，抗共模干扰能力强"
        },
        {
          "key": "C",
          "text": "总线上可挂多个收发器，支持多设备"
        },
        {
          "key": "D",
          "text": "传输距离可达上千米"
        }
      ],
      "answer": [
        "B",
        "C",
        "D"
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
          "text": "SCLK 和 CS"
        },
        {
          "key": "C",
          "text": "TX 和 RX"
        },
        {
          "key": "D",
          "text": "SDA 数据线和 SCL 时钟线"
        }
      ],
      "answer": "D",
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
          "text": "两根线同时拉低"
        },
        {
          "key": "D",
          "text": "SDA 由低变高"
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
          "text": "SCL 上产生负脉冲"
        },
        {
          "key": "B",
          "text": "接收方把 SDA 拉低表示应答，保持高电平表示 NACK"
        },
        {
          "key": "C",
          "text": "不需要应答"
        },
        {
          "key": "D",
          "text": "发送方主动拉高 SDA"
        }
      ],
      "answer": "B",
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
          "text": "MISO 主入从出"
        },
        {
          "key": "B",
          "text": "CS/SS 片选"
        },
        {
          "key": "C",
          "text": "SCLK 串行时钟"
        },
        {
          "key": "D",
          "text": "MOSI 主出从入"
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
          "text": "CPOL=1，CPHA=0"
        },
        {
          "key": "B",
          "text": "CPOL=1，CPHA=1"
        },
        {
          "key": "C",
          "text": "CPOL=0，CPHA=0，空闲低电平、第一个边沿采样"
        },
        {
          "key": "D",
          "text": "CPOL=0，CPHA=1"
        }
      ],
      "answer": "C",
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
          "text": "发送一个地址字节让从机比对"
        },
        {
          "key": "B",
          "text": "广播时钟信号"
        },
        {
          "key": "C",
          "text": "把对应从设备的 CS 片选线拉低"
        },
        {
          "key": "D",
          "text": "修改 MISO 电平"
        }
      ],
      "answer": "C",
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
          "text": "SPI 时钟和速率通常更高"
        },
        {
          "key": "B",
          "text": "IIC 有应答机制，SPI 没有"
        },
        {
          "key": "C",
          "text": "IIC 半双工，SPI 全双工"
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
          "text": "应答 ACK 错误"
        },
        {
          "key": "B",
          "text": "位错误"
        },
        {
          "key": "C",
          "text": "奇偶校验错误"
        },
        {
          "key": "D",
          "text": "CRC 错误"
        }
      ],
      "answer": "C",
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
          "text": "SRAM 容量大、价格便宜，做主存"
        },
        {
          "key": "B",
          "text": "SRAM 不需刷新、速度快、成本高，常用于片内 RAM 和 Cache"
        },
        {
          "key": "C",
          "text": "两者都需要时钟同步刷新"
        },
        {
          "key": "D",
          "text": "DRAM 不需要刷新，靠电容永久保存"
        }
      ],
      "answer": "B",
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
          "text": "ROM"
        },
        {
          "key": "B",
          "text": "RAM"
        },
        {
          "key": "C",
          "text": "EEPROM"
        },
        {
          "key": "D",
          "text": "Flash"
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
          "text": "不需要擦除就能按字节改写"
        },
        {
          "key": "B",
          "text": "支持 XIP 片上直接取指，随机读快，容量小、单位成本高"
        },
        {
          "key": "C",
          "text": "容量大、便宜，CPU 可直接在上面运行代码"
        },
        {
          "key": "D",
          "text": "完全不能擦写"
        }
      ],
      "answer": "B",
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
          "text": "硬盘 > RAM > Cache"
        },
        {
          "key": "C",
          "text": "主存 > 寄存器 > Cache"
        },
        {
          "key": "D",
          "text": "Cache > 寄存器 > 外存"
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
          "text": "RISC 不支持流水线"
        },
        {
          "key": "C",
          "text": "x86 是典型 RISC"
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
          "text": "数据冒险，可用旁路转发（forwarding）或插入停顿解决"
        },
        {
          "key": "B",
          "text": "控制冒险，分支跳转引起"
        },
        {
          "key": "C",
          "text": "不是冒险，流水线自动处理"
        },
        {
          "key": "D",
          "text": "结构冒险，资源冲突"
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
          "text": "永远不写主存"
        },
        {
          "key": "C",
          "text": "每次写 Cache 的同时立刻写主存"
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
          "text": "异常来自外部，中断来自内部"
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
          "text": "中断由外部硬件异步引起，异常由 CPU 执行指令本身同步引起"
        }
      ],
      "answer": "D",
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
          "text": "CPU 全程参与每个字节搬运"
        },
        {
          "key": "B",
          "text": "提高数据的计算精度"
        },
        {
          "key": "C",
          "text": "替代 CPU 执行指令运算"
        },
        {
          "key": "D",
          "text": "外设和内存间直接搬运，CPU 只做初始化配置，传输完再中断通知"
        }
      ],
      "answer": "D",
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
          "text": "耗时的数据处理，应推给底半部"
        },
        {
          "key": "C",
          "text": "调用可能引起睡眠的信号量、mutex"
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
          "text": "kmalloc 可以申请任意大小且无上限"
        },
        {
          "key": "B",
          "text": "DMA 缓冲区应该用 vmalloc"
        },
        {
          "key": "C",
          "text": "kmalloc 物理和虚拟地址都连续、大小受限、速度快，用于一般内核对象"
        },
        {
          "key": "D",
          "text": "vmalloc 保证物理地址连续，适合 DMA"
        }
      ],
      "answer": "C",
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
          "text": "分配速度比 kzalloc 快很多"
        },
        {
          "key": "D",
          "text": "内存与设备绑定，驱动 detach/卸载时内核自动释放，防止泄漏"
        }
      ],
      "answer": "D",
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
          "text": "REG |= (1 << 3);"
        },
        {
          "key": "B",
          "text": "REG &= (1 << 3);"
        },
        {
          "key": "C",
          "text": "REG ^= (1 << 3);"
        },
        {
          "key": "D",
          "text": "REG = (1 << 3);"
        }
      ],
      "answer": "A",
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
          "text": "REG = ~(1 << 5);"
        },
        {
          "key": "B",
          "text": "REG |= ~(1 << 5);"
        },
        {
          "key": "C",
          "text": "REG &= (1 << 5);"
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
          "text": "REG ^= (1 << 2);"
        },
        {
          "key": "B",
          "text": "REG = ~REG;"
        },
        {
          "key": "C",
          "text": "REG &= ~(1 << 2);"
        },
        {
          "key": "D",
          "text": "REG |= (1 << 2);"
        }
      ],
      "answer": "A",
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
          "text": "if (REG == (1 << 4))"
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
          "text": "if (REG | (1 << 4))"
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
          "text": "`n & (n - 1)` 可以消去 n 最低位的 1，常用于判断是否为 2 的幂"
        },
        {
          "key": "B",
          "text": "位运算只能用于无符号数，对有符号数做移位会直接编译报错"
        },
        {
          "key": "C",
          "text": "`n & 1` 可以判断整数 n 的奇偶性（结果为 1 是奇数）"
        },
        {
          "key": "D",
          "text": "`n >> 1` 等价于对正数 n 除以 2，且通常比除法指令更快"
        }
      ],
      "answer": [
        "A",
        "C",
        "D"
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
          "text": "位带通过把多位数据压缩成 1 位来减少内存占用空间"
        },
        {
          "key": "B",
          "text": "位带是 FPU 的一部分，用于加速浮点运算的执行"
        },
        {
          "key": "C",
          "text": "位带用于加快 CPU 从 Flash 读取指令的速度"
        },
        {
          "key": "D",
          "text": "位带把对某个 bit 的读改写映射成一次原子写，避免中断打断"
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
          "text": "volatile 能保证对变量的访问是原子的，不会被中断打断"
        },
        {
          "key": "B",
          "text": "加了 volatile 后变量会自动加锁，多线程下绝对安全"
        },
        {
          "key": "C",
          "text": "volatile 只阻止编译器优化、保证每次都真实读写内存，但不保证操作的原子性"
        },
        {
          "key": "D",
          "text": "volatile 会让变量只能读不能写"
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
          "text": "const volatile 中，const 表示软件只读，volatile 表示硬件可改变，二者并不矛盾"
        },
        {
          "key": "B",
          "text": "const volatile 语义冲突，这样写编译器会直接报错，无法通过编译"
        },
        {
          "key": "C",
          "text": "const volatile 表示该变量在 Flash 和 RAM 中各保存一份副本"
        },
        {
          "key": "D",
          "text": "const volatile 中 volatile 会让 const 失效，变量重新变成可读写"
        }
      ],
      "answer": "A",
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
          "text": "两种 volatile 声明都不合法，无法通过编译器的语法检查"
        },
        {
          "key": "B",
          "text": "两种 volatile 声明中，甲修饰指向的数据，乙修饰指针变量本身"
        },
        {
          "key": "C",
          "text": "两种 volatile 声明完全等价，没有任何区别，可互换"
        },
        {
          "key": "D",
          "text": "两种 volatile 声明中，甲修饰指针本身，乙修饰指向的数据"
        }
      ],
      "answer": "B",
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
          "text": "忘加 volatile 时中断将无法再修改 flag，标志保持原值"
        },
        {
          "key": "B",
          "text": "忘加 volatile 时 flag 自动变成 1，等待循环立刻退出"
        },
        {
          "key": "C",
          "text": "忘加 volatile 时程序功能完全正常，volatile 可有可无"
        },
        {
          "key": "D",
          "text": "忘加 volatile 时编译器把 flag 优化成只读一次的死循环，永远等不到"
        }
      ],
      "answer": "D",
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
          "text": "int (*arr)(int)[10];"
        },
        {
          "key": "B",
          "text": "int *arr[10](int);"
        },
        {
          "key": "C",
          "text": "int arr[10](int);"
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
          "text": "回调参数 cb 是一个返回 uint8_t 的普通函数，不是指针"
        },
        {
          "key": "B",
          "text": "回调参数 cb 是函数指针，调用者把收到数据后执行的函数传给驱动"
        },
        {
          "key": "C",
          "text": "回调参数 cb 是一个普通 uint8_t 变量，用于存放收到的数据"
        },
        {
          "key": "D",
          "text": "回调参数 cb 是数组参数，接收一段数据缓冲区的内容"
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
          "text": "指针类型不匹配，不能这样赋值"
        },
        {
          "key": "B",
          "text": "移动一整行，即 4 个 int、共 16 字节，指向下一行 a[1]"
        },
        {
          "key": "C",
          "text": "移动 1 字节"
        },
        {
          "key": "D",
          "text": "移动一个 int，即 4 字节"
        }
      ],
      "answer": "B",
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
          "text": "void 指针可以直接解引用，读取其中保存的数据"
        },
        {
          "key": "B",
          "text": "void 指针指向 void 类型数据，只能保存地址 0"
        },
        {
          "key": "C",
          "text": "void 指针作为通用指针承载任意类型地址，使用前再转成具体类型"
        },
        {
          "key": "D",
          "text": "void 指针不能作为函数参数，只能用于变量声明"
        }
      ],
      "answer": "C",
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
          "text": "两者完全等价，都能随意修改"
        },
        {
          "key": "B",
          "text": "a 指向只读常量，p 指向可写数组"
        },
        {
          "key": "C",
          "text": "两种写法都不合法"
        },
        {
          "key": "D",
          "text": "p 指向只读字符串常量（通常在 Flash/常量区），改它未定义；a 是栈上的可写副本，可以改元素"
        }
      ],
      "answer": "D",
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
          "text": "restrict 修饰的指针必须用寄存器实现，不能放在内存"
        },
        {
          "key": "B",
          "text": "restrict 表示指针指向的内容只读，不能通过它修改"
        },
        {
          "key": "C",
          "text": "restrict 承诺两个指针不指向同一内存无别名，编译器可激进优化"
        },
        {
          "key": "D",
          "text": "restrict 会在运行时检查指针是否越界并抛出错误"
        }
      ],
      "answer": "C",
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
          "text": "a、b 类型相同，编译器自动判定它们不可能相等"
        },
        {
          "key": "B",
          "text": "编译器一定直接返回 1，无需考虑 a==b"
        },
        {
          "key": "C",
          "text": "会直接编译报错"
        },
        {
          "key": "D",
          "text": "编译器必须保守地重新从内存读 *a，不能假设它仍是 1，因为若 a==b，*b=2 已把它改成 2"
        }
      ],
      "answer": "D",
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
          "text": "函数指针分层可以让函数运行得更快，减少调用开销"
        },
        {
          "key": "B",
          "text": "函数指针分层用指针替代所有变量，减少内存占用"
        },
        {
          "key": "C",
          "text": "函数指针分层强制被传入的函数只能被调用一次"
        },
        {
          "key": "D",
          "text": "函数指针分层让上层注入完成后的动作，下层不依赖上层实现解耦"
        }
      ],
      "answer": "D",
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
          "text": "9"
        },
        {
          "key": "B",
          "text": "8"
        },
        {
          "key": "C",
          "text": "6"
        },
        {
          "key": "D",
          "text": "12"
        }
      ],
      "answer": "D",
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
          "text": "pack(1) 紧凑对齐后结构体变大，访问速度也更快"
        },
        {
          "key": "B",
          "text": "pack(1) 省掉填充字节使结构体变小，但未对齐访问可能变慢甚至出错"
        },
        {
          "key": "C",
          "text": "pack(1) 会把所有成员强制转换成 1 字节类型再排列"
        },
        {
          "key": "D",
          "text": "pack(1) 只影响书写风格，对内存布局和访问没有影响"
        }
      ],
      "answer": "B",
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
          "text": "位域能保证不同编译器生成完全相同的字节布局，可跨平台"
        },
        {
          "key": "B",
          "text": "位域只能用于 8 位变量，不能用于 32 位类型"
        },
        {
          "key": "C",
          "text": "位域中 :0 字段占 0 位，在结构里没有任何作用"
        },
        {
          "key": "D",
          "text": "位域可按 bit 命名字段很直观，但排列顺序和填充与编译器相关"
        }
      ],
      "answer": "D",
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
          "text": "端序判断中该系统不支持 32 位变量，读取结果异常"
        },
        {
          "key": "B",
          "text": "端序判断中读到 p[0]=0x78 是小端，低字节存在低地址"
        },
        {
          "key": "C",
          "text": "端序判断中该现象是大端，高字节存在低地址"
        },
        {
          "key": "D",
          "text": "端序判断中仅凭一个字节无法判断系统的大小端"
        }
      ],
      "answer": "B",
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
          "text": "栈生长方向是向低地址满递减，每压入一个变量栈指针就往下走"
        },
        {
          "key": "B",
          "text": "栈生长方向中局部变量地址由变量名的长度决定"
        },
        {
          "key": "C",
          "text": "栈生长方向中局部变量存储在 Flash 里，不占用 RAM"
        },
        {
          "key": "D",
          "text": "栈生长方向是向高地址增长，后定义的变量地址更大"
        }
      ],
      "answer": "A",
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
          "text": "局部数组/缓冲区写越界，踩坏了相邻的栈数据或返回地址"
        },
        {
          "key": "B",
          "text": "全局变量定义过多导致栈溢出"
        },
        {
          "key": "C",
          "text": "局部大数组、过深的函数调用链超过了预留栈大小"
        },
        {
          "key": "D",
          "text": "递归层数过深或没有正确终止，每层都压栈，栈空间被耗尽"
        }
      ],
      "answer": [
        "A",
        "C",
        "D"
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
          "text": "内存泄漏时系统会自动回收这些内存，长期运行没有影响"
        },
        {
          "key": "B",
          "text": "内存泄漏持续 malloc 会把 Flash 空间写满，无法存储"
        },
        {
          "key": "C",
          "text": "内存泄漏使堆被逐渐占满、可用内存下降，最终 malloc 返回 NULL"
        },
        {
          "key": "D",
          "text": "内存泄漏第一次发生时程序就会立即死机，停止运行"
        }
      ],
      "answer": "C",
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
          "text": "stdint 类型位数固定可移植，因为 int 宽度随平台可能是 16 或 32 位"
        },
        {
          "key": "B",
          "text": "stdint 类型编译后占用的 Flash 空间更少，能节省程序的存储空间"
        },
        {
          "key": "C",
          "text": "stdint 类型的运行速度一定更快，生成的机器指令也更加精简"
        },
        {
          "key": "D",
          "text": "stdint 类型之外，普通的 int 类型不能用于访问寄存器"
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
          "text": "0（无符号整数按模 2^8 回绕，溢出被明确定义）"
        },
        {
          "key": "B",
          "text": "程序崩溃"
        },
        {
          "key": "C",
          "text": "256"
        },
        {
          "key": "D",
          "text": "保持 255 不变"
        }
      ],
      "answer": "A",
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
          "text": "有符号溢出一定得到 INT_MIN，结果可以依赖，与无符号类似"
        },
        {
          "key": "B",
          "text": "有符号溢出会触发硬件中断，由中断处理函数接管"
        },
        {
          "key": "C",
          "text": "有符号溢出属于未定义行为，标准不规定，优化下结果不可预测"
        },
        {
          "key": "D",
          "text": "有符号溢出和无符号回绕一样按模计算，结果确定"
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
          "text": "条件为假，-1 显然小于 1"
        },
        {
          "key": "B",
          "text": "编译报错，不能比较"
        },
        {
          "key": "C",
          "text": "条件为真。-1 被隐式转换成无符号数，变成一个很大的正数，因此大于 1"
        },
        {
          "key": "D",
          "text": "结果随机"
        }
      ],
      "answer": "C",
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
          "text": "浮点比较中 C 语言不支持浮点数的 == 运算，编译会报错"
        },
        {
          "key": "B",
          "text": "浮点比较只能先转换为整数后再比较，没有其他方式"
        },
        {
          "key": "C",
          "text": "浮点直接比较一定得到错误结果，无法判断两者是否相等"
        },
        {
          "key": "D",
          "text": "浮点比较应判断两者差值是否小于阈值 epsilon，因为存在表示误差"
        }
      ],
      "answer": "D",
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
          "text": "7（直接文本替换成 a+1*a+1，按优先级 = 3+1*3+1）"
        },
        {
          "key": "B",
          "text": "4"
        },
        {
          "key": "C",
          "text": "16"
        },
        {
          "key": "D",
          "text": "9"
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
          "text": "让宏里的代码循环执行直到条件为假"
        },
        {
          "key": "B",
          "text": "让宏在语法上成为一条完整语句，调用后加分号安全，if/else 等场景不会出问题"
        },
        {
          "key": "C",
          "text": "防止宏被重复定义"
        },
        {
          "key": "D",
          "text": "提高宏的运行速度"
        }
      ],
      "answer": "B",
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
          "text": "# 与 ## 中，# 把参数字符串化，## 把两个记号拼接成一个"
        },
        {
          "key": "B",
          "text": "# 与 ## 中，# 用于包含头文件，## 用于条件编译判断"
        },
        {
          "key": "C",
          "text": "# 与 ## 中，# 表示注释，## 表示逻辑与运算"
        },
        {
          "key": "D",
          "text": "# 与 ## 两者都只用于数学运算，不处理记号"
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
          "text": "通过是否定义 DEBUG 宏切换代码，发布版可彻底去掉调试代码，不占空间也不影响运行"
        },
        {
          "key": "B",
          "text": "条件编译里的代码永远不会被编译"
        },
        {
          "key": "C",
          "text": "让程序运行时自动判断是否出错"
        },
        {
          "key": "D",
          "text": "用来替代 if 语句以提高可读性"
        }
      ],
      "answer": "A",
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
          "text": "__VA_ARGS__ 表示函数的返回值，用于接收结果"
        },
        {
          "key": "B",
          "text": "__VA_ARGS__ 代表省略号对应的一组可变参数，整体替换进宏"
        },
        {
          "key": "C",
          "text": "__VA_ARGS__ 保存当前源文件的文件名，用于日志输出"
        },
        {
          "key": "D",
          "text": "__VA_ARGS__ 是一个固定的全局变量，值不可改变"
        }
      ],
      "answer": "B",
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
          "text": "可重入函数的函数体内不能声明任何局部变量，只能用全局"
        },
        {
          "key": "B",
          "text": "可重入函数不能调用其他任何函数，只能执行本函数语句"
        },
        {
          "key": "C",
          "text": "可重入函数必须用 inline 关键字定义，否则无法重入"
        },
        {
          "key": "D",
          "text": "可重入函数不依赖静态变量和全局状态，所有状态由参数和栈提供"
        }
      ],
      "answer": "D",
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
          "text": "ISR 禁用函数是因为 C 规定 ISR 只能调用返回值为 void 的函数"
        },
        {
          "key": "B",
          "text": "ISR 禁用函数是因为它们内部用静态状态或锁、不可重入，且可能阻塞"
        },
        {
          "key": "C",
          "text": "ISR 禁用函数是因为代码太长，Flash 空间放不下这些函数"
        },
        {
          "key": "D",
          "text": "ISR 禁用函数是因为调用它们会自动关闭所有中断，无法恢复"
        }
      ],
      "answer": "B",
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
          "text": "weak 弱定义会让该函数不被编译，不占用任何代码空间"
        },
        {
          "key": "B",
          "text": "weak 弱符号在运行时会自动重命名，避免与用户函数冲突"
        },
        {
          "key": "C",
          "text": "weak 弱定义在链接时若有强符号就用强符号，没有才用弱的占位"
        },
        {
          "key": "D",
          "text": "weak 弱定义是 C 语言的函数重载机制，支持同名不同参"
        }
      ],
      "answer": "C",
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
          "text": "启动代码把 .data 从 Flash 复制到 RAM、把 .bss 清零，之后才进入 main"
        },
        {
          "key": "B",
          "text": "data/bss 启动时未初始化的变量值是随机的，不能假设它们为 0"
        },
        {
          "key": "C",
          "text": "data/bss 启动时所有全局变量都留在 Flash 中，运行时不占用 RAM 空间"
        },
        {
          "key": "D",
          "text": "data/bss 启动时由 main 函数里的语句逐个完成变量的初始化"
        }
      ],
      "answer": "A",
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
          "text": "static 可见性让函数可以被多个文件重复定义而不报错"
        },
        {
          "key": "B",
          "text": "static 可见性限制作用域在当前 .c 文件，对其他文件不可见，避免冲突"
        },
        {
          "key": "C",
          "text": "static 可见性让变量放进 Flash，只能读不能写，做常量"
        },
        {
          "key": "D",
          "text": "static 可见性会延长变量的初始化时间，推迟到使用前"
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
          "text": "MCU 内部不含存储单元，运行所需的程序和数据都必须放在外部扩展存储器中"
        },
        {
          "key": "B",
          "text": "MCU 的内核不采用取指译码执行，工作方式与通用微处理器完全不同"
        },
        {
          "key": "C",
          "text": "MCU 在单芯片内集成 CPU、RAM/Flash 和常用外设，加少量元件即可运行"
        },
        {
          "key": "D",
          "text": "MCU 只能运行汇编程序，无法运行 C 语言等编译型高级语言程序"
        }
      ],
      "answer": "C",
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
          "text": "哈佛结构下指令和数据共用一条总线，同一时刻只能取指令或读数据"
        },
        {
          "key": "B",
          "text": "哈佛结构中指令和数据各有独立总线，可在同一周期并行取指和读数据"
        },
        {
          "key": "C",
          "text": "哈佛结构要求指令和数据放在同一存储器，统一编址、统一访问"
        },
        {
          "key": "D",
          "text": "哈佛结构是 ARM 独有说法，与指令和数据的总线组织方式无关"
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
          "text": "存储器映射 I/O 要求用一组独立于访存指令的专用 I/O 指令访问外设"
        },
        {
          "key": "B",
          "text": "存储器映射 I/O 把外设寄存器分配到固定内存地址，用普通访存指令即可操作"
        },
        {
          "key": "C",
          "text": "存储器映射 I/O 是把片内 RAM 临时当作输出设备，直接向外发送数据"
        },
        {
          "key": "D",
          "text": "存储器映射 I/O 中外设寄存器没有地址，只能通过中断方式间接访问"
        }
      ],
      "answer": "B",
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
          "text": "32 位寄存器每次必须整体写满，无法单独修改其中某一个 bit 的状态"
        },
        {
          "key": "B",
          "text": "32 位寄存器指该寄存器对外引出了 32 个可独立接线的物理引脚"
        },
        {
          "key": "C",
          "text": "32 位寄存器只能保存一个开关状态，不能同时承载多个功能配置"
        },
        {
          "key": "D",
          "text": "32 位寄存器一个地址对应 32 bit，各 bit 或 bit 组分别控制功能"
        }
      ],
      "answer": "D",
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
          "text": "时钟周期是时钟一个完整振荡所花时间，等于频率倒数，是最小时间单位"
        },
        {
          "key": "B",
          "text": "时钟周期指 CPU 完整执行一条指令所需要的时间，通常也叫指令周期"
        },
        {
          "key": "C",
          "text": "时钟周期由外部晶振的物理尺寸决定，与振荡频率高低没有关系"
        },
        {
          "key": "D",
          "text": "时钟周期表示完成一次函数调用并返回到调用点所花的时间"
        }
      ],
      "answer": "A",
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
          "text": "Cortex-M 流水线指令大多 1 周期，但访存分支要多周期且受等待状态影响"
        },
        {
          "key": "B",
          "text": "Cortex-M 所有指令都精确占用相同的固定机器周期，与指令类型无关"
        },
        {
          "key": "C",
          "text": "Cortex-M 没有时钟信号，因此无法用周期数来衡量指令执行速度"
        },
        {
          "key": "D",
          "text": "Cortex-M 每条指令的机器周期由外部晶振决定，且始终保持恒定"
        }
      ],
      "answer": "A",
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
          "text": "AHB/APB 中 APB 速度更高，主要用于连接内核和 DMA 等高速设备"
        },
        {
          "key": "B",
          "text": "AHB/APB 都不参与数据传输，所有外设都直接连接在 CPU 内核上"
        },
        {
          "key": "C",
          "text": "AHB/APB 是两根通用 GPIO，仅用于芯片上电时的启动模式选择"
        },
        {
          "key": "D",
          "text": "AHB/APB 中 AHB 是高速总线接内核，APB 经桥接低速外设并分 APB1/2"
        }
      ],
      "answer": "D",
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
          "text": "ARM 与 ST 的关系中，STM32 内核由 ST 完全自研，与 ARM 没有任何关系"
        },
        {
          "key": "B",
          "text": "ARM 与 ST 的关系中，ARM 负责设计并直接生产 STM32，ST 只负责销售"
        },
        {
          "key": "C",
          "text": "ARM 与 ST 的关系中，ARM 授权内核，ST 加外设存储封装，CMSIS 统一接口"
        },
        {
          "key": "D",
          "text": "ARM 与 ST 的关系中，厂商只能更换封装，无法在内核外增加任何外设"
        }
      ],
      "answer": "C",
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
          "text": "时钟只用于定时器计时，去掉时钟后 CPU 仍可正常取指和执行程序"
        },
        {
          "key": "B",
          "text": "时钟提供统一节拍，内部触发器靠时钟沿同步更新，让取指运算写回有序发生"
        },
        {
          "key": "C",
          "text": "时钟信号的主要作用是给芯片提供工作电源，决定供电是否稳定"
        },
        {
          "key": "D",
          "text": "时钟负责把编译好的程序下载并写入 Flash，完成程序烧录"
        }
      ],
      "answer": "B",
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
          "text": "四类时钟源都来自外部晶振，彼此之间只是输出频率不同"
        },
        {
          "key": "B",
          "text": "四类时钟源中 H 高速 L 低速，I 内部 RC 精度差，E 外部晶振精度高"
        },
        {
          "key": "C",
          "text": "四类时钟源中 LSE 输出高速时钟，主要用于驱动 CPU 主频运算"
        },
        {
          "key": "D",
          "text": "四类时钟源中内部 RC 的精度天然高于外部晶振，更适合做主时钟"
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
          "text": "PLL 把输入时钟降到零频，用于芯片关机和彻底停止运行"
        },
        {
          "key": "B",
          "text": "PLL 把 HSI/HSE 等较低频率倍频成更高系统时钟，兼顾晶振与主频"
        },
        {
          "key": "C",
          "text": "PLL 专门输出 1 Hz 基准信号，用于 RTC 实时时钟计时"
        },
        {
          "key": "D",
          "text": "PLL 是一个独立的串行通信外设，用于外设之间传数据"
        }
      ],
      "answer": "B",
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
          "text": "时钟树让不同模块工作在合适频率，兼顾性能功耗和总线规格，可独立开关"
        },
        {
          "key": "B",
          "text": "时钟树通过多级分频来增加芯片可用的引脚数量，扩展外设接口"
        },
        {
          "key": "C",
          "text": "时钟树强制内核和所有外设都运行在同一个固定频率上"
        },
        {
          "key": "D",
          "text": "时钟树只负责电源分配，与各模块的工作频率没有关系"
        }
      ],
      "answer": "A",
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
          "text": "未使能外设时钟时写入的数据会保存到 Flash，下次上电自动生效"
        },
        {
          "key": "B",
          "text": "未使能外设时钟时芯片会立即检测到错误并触发自动复位"
        },
        {
          "key": "C",
          "text": "未使能外设时钟时外设会自行打开时钟，软件无需在 RCC 配置"
        },
        {
          "key": "D",
          "text": "未使能外设时钟时写入看似执行但外设不工作，寄存器读不到正确值"
        }
      ],
      "answer": "D",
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
          "text": "上电复位与 Boot 中，系统存储器里存放的是用户编写的主程序"
        },
        {
          "key": "B",
          "text": "POR 先复位，Boot 引脚决定从 Flash、系统存储器 ISP 还是 SRAM 启动"
        },
        {
          "key": "C",
          "text": "上电复位与 Boot 中，Boot 引脚的电平决定了程序最终运行的主频"
        },
        {
          "key": "D",
          "text": "上电复位与 Boot 中，上电后无需复位，CPU 直接从当前的地址开始执行程序"
        }
      ],
      "answer": "B",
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
          "text": "中断与轮询相比，中断只适用于定时器，无法用于串口等其他外设"
        },
        {
          "key": "B",
          "text": "中断与轮询相比，使用中断会拉高 CPU 主频，使指令执行更快"
        },
        {
          "key": "C",
          "text": "中断与轮询相比，轮询不占 CPU 资源，整体效率比中断更高"
        },
        {
          "key": "D",
          "text": "中断与轮询相比，事件发生时硬件主动通知，实时性好且 CPU 平时可休眠"
        }
      ],
      "answer": "D",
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
          "text": "中断向量表是一段 RAM 空间，用于保存中断处理过程中的临时变量"
        },
        {
          "key": "B",
          "text": "中断向量表是用户数据缓冲区，与中断处理函数的跳转地址无关"
        },
        {
          "key": "C",
          "text": "中断向量表按中断号存放各 ISR 入口地址，中断发生时硬件据此跳转"
        },
        {
          "key": "D",
          "text": "中断向量表中只保存每个中断的优先级数值，不保存入口地址"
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
          "text": "NVIC 在中断进入时由硬件自动保存现场，完成寄存器压栈操作"
        },
        {
          "key": "B",
          "text": "NVIC 直接执行具体的浮点运算，为浮点指令提供运算结果"
        },
        {
          "key": "C",
          "text": "NVIC 负责中断优先级仲裁与嵌套管理，决定先响应哪个中断"
        },
        {
          "key": "D",
          "text": "NVIC 负责中断的使能禁能、挂起和清除等状态管理"
        }
      ],
      "answer": "B",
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
          "text": "抢占与子优先级中，优先级数值越大代表中断的优先级越高"
        },
        {
          "key": "B",
          "text": "抢占与子优先级中，子优先级高的中断可以打断抢占优先级低的"
        },
        {
          "key": "C",
          "text": "抢占与子优先级都能形成中断嵌套，二者实际没有区别"
        },
        {
          "key": "D",
          "text": "抢占与子优先级中，高抢占可打断低抢占嵌套，子优先级只在同抢占时排序"
        }
      ],
      "answer": "D",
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
          "text": "优先级分组决定高 4 个有效 bit 如何分配给抢占优先级和子优先级"
        },
        {
          "key": "B",
          "text": "优先级分组用于设置外设总线的时钟频率，决定外设的运行速度"
        },
        {
          "key": "C",
          "text": "优先级分组决定芯片可支持的中断总数，影响中断的总数量"
        },
        {
          "key": "D",
          "text": "优先级分组规定中断向量表的物理地址，决定跳转的具体位置"
        }
      ],
      "answer": "A",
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
          "text": "中断机制中尾链晚到会显著增加延迟，实际开发中应尽量避免使用"
        },
        {
          "key": "B",
          "text": "中断机制中晚到指压栈期间来更高优先级中断，压完栈直接服务高者"
        },
        {
          "key": "C",
          "text": "中断机制中尾链指 ISR 结束还有挂起时，省去弹栈压栈直接进下一个"
        },
        {
          "key": "D",
          "text": "中断机制中延迟指确认中断到执行首条指令的时间，含自动压栈开销"
        }
      ],
      "answer": [
        "B",
        "C",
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
          "text": "未清中断标志时中断条件仍满足，退出 ISR 后立刻又被触发，反复进入"
        },
        {
          "key": "B",
          "text": "未清中断标志时 NVIC 会自动永久关闭该中断，之后不再响应"
        },
        {
          "key": "C",
          "text": "未清中断标志时标志会在固定时间后由硬件自动清零，无需处理"
        },
        {
          "key": "D",
          "text": "未清中断标志时会导致芯片直接复位，重新从启动地址执行"
        }
      ],
      "answer": "A",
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
          "text": "GPIO 八模式含 4 输入（浮空上下拉模拟）和 4 输出（推挽开漏复用）"
        },
        {
          "key": "B",
          "text": "GPIO 八模式中模拟模式属于数字输出，用于输出高低电平的信号"
        },
        {
          "key": "C",
          "text": "GPIO 八模式全部是输出模式，不包含任何输入的工作模式"
        },
        {
          "key": "D",
          "text": "GPIO 八模式只有输入和输出两类，不存在复用功能的模式"
        }
      ],
      "answer": "A",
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
          "text": "推挽与开漏中，开漏能主动输出强高电平，而推挽反而不能主动输出"
        },
        {
          "key": "B",
          "text": "推挽与开漏中，推挽必须外接上拉电阻，才能够输出高电平信号"
        },
        {
          "key": "C",
          "text": "推挽与开漏中，推挽用 PMOS+NMOS 主动输出，开漏靠外部上拉线与"
        },
        {
          "key": "D",
          "text": "推挽与开漏的电路完全相同，只是名称叫法不同，没有任何实际区别"
        }
      ],
      "answer": "C",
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
          "text": "上下拉与浮空相比，上下拉给引脚确定默认电平，浮空无信号时电平不确定"
        },
        {
          "key": "B",
          "text": "上下拉与浮空相比，下拉电阻把引脚接到电源正极而非地"
        },
        {
          "key": "C",
          "text": "上下拉与浮空相比，上拉后引脚永远为 1，外部信号无法改变"
        },
        {
          "key": "D",
          "text": "上下拉与浮空相比，浮空输入电平最稳定，实际应优先选用"
        }
      ],
      "answer": "A",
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
          "text": "模拟模式断开数字触发器和上下拉，引脚直接连 ADC 通道，减少漏电"
        },
        {
          "key": "B",
          "text": "模拟模式让引脚输出连续的模拟音频信号，可驱动扬声器发声"
        },
        {
          "key": "C",
          "text": "模拟模式用于增强数字驱动能力，提高引脚的翻转输出速度"
        },
        {
          "key": "D",
          "text": "模拟模式把引脚重映射为另一个串口，用于串行通信的功能"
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
          "text": "BSRR 用于读取 ADC 的转换结果，获取模拟电压对应的数字量"
        },
        {
          "key": "B",
          "text": "BSRR 写一次就原子地置位复位指定位，不怕中断打断且不影响其他位"
        },
        {
          "key": "C",
          "text": "BSRR 会降低引脚的翻转速度，不适合需要快速输出的场景"
        },
        {
          "key": "D",
          "text": "BSRR 能一次把全部 16 个端口设置为随机值，用于快速初始化"
        }
      ],
      "answer": "B",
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
          "text": "UART 帧含起始位、数据位、可选校验位和停止位，无时钟线靠波特率对齐"
        },
        {
          "key": "B",
          "text": "UART 帧由独立时钟线和数据线共同组成，属于同步通信方式"
        },
        {
          "key": "C",
          "text": "UART 帧只有数据位，不包含起始位和停止位等辅助位"
        },
        {
          "key": "D",
          "text": "UART 帧的起始位固定为高电平，停止位为低电平"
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
          "text": "波特率与 BRR 中，波特率由外接电阻决定，与寄存器配置无关"
        },
        {
          "key": "B",
          "text": "波特率与 BRR 中，115200 指每秒 115200 字节，BRR 控制引脚数"
        },
        {
          "key": "C",
          "text": "波特率与 BRR 中，BRR 用来存储接收到的数据内容"
        },
        {
          "key": "D",
          "text": "波特率与 BRR 中，115200 指每秒 bit 数，BRR 配分频产生位时序"
        }
      ],
      "answer": "D",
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
          "text": "寄存器发送时先等待 TC 置位，再从 DR 中读取数据"
        },
        {
          "key": "B",
          "text": "寄存器发送时等 TXE 置位写 DR，需要确保发完再等 TC 置位"
        },
        {
          "key": "C",
          "text": "寄存器发送时等待 RXNE 置位后，再向 DR 写入数据"
        },
        {
          "key": "D",
          "text": "寄存器发送时直接写 DR，无需等待任何标志位即可"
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
          "text": "RXNE 与 DR 中，接收到的数据保存在 BSRR 寄存器而非 DR"
        },
        {
          "key": "B",
          "text": "RXNE 与 DR 中，收完一帧放 DR 并置 RXNE，读 DR 后自动清零"
        },
        {
          "key": "C",
          "text": "RXNE 与 DR 中，读取 DR 会让 RXNE 标志位置位而非清零"
        },
        {
          "key": "D",
          "text": "RXNE 与 DR 中，RXNE 表示 DR 为空、当前没有数据"
        }
      ],
      "answer": "B",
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
          "text": "TXE 与 TC 中，TXE 表示整帧发完，TC 只表示 DR 为空"
        },
        {
          "key": "B",
          "text": "TXE 与 TC 中，TXE 只表示 DR 空，TC 表示移位寄存器也空整帧发完"
        },
        {
          "key": "C",
          "text": "TXE 与 TC 中，TC 只在接收数据时才会置位，与发送无关"
        },
        {
          "key": "D",
          "text": "TXE 与 TC 含义完全相同，可以互换使用，没有区别"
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
          "text": "ORE 是正常工作标志，出现后无需任何处理，继续接收即可"
        },
        {
          "key": "B",
          "text": "ORE 置位会让芯片自动降低主频，减慢通信速度"
        },
        {
          "key": "C",
          "text": "ORE 表示发送太快，向 DR 写数据即可清除该标志"
        },
        {
          "key": "D",
          "text": "ORE 是数据未读走又被覆盖，需读 SR 再读 DR 清除并补救数据"
        }
      ],
      "answer": "D",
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
          "text": "开 GPIO/UART 时钟 → 配 GPIO 复用 → 先使能 UART → 再写 BRR 和 CR1/2/3 → 最后配中断"
        },
        {
          "key": "B",
          "text": "直接配 GPIO 为复用 → 按 PCLK 写 BRR → 设 CR1/2/3 → 使能 UART → 配中断或 DMA"
        },
        {
          "key": "C",
          "text": "开时钟 → 配 GPIO 为普通推挽输出 → 写 BRR → 设 CR1/2/3 → 使能 UART → 配 DMA"
        },
        {
          "key": "D",
          "text": "开 GPIO/UART 时钟 → 配 GPIO 复用 → 写 BRR → 设 CR1/2/3 → 使能 UART → 配中断或 DMA"
        }
      ],
      "answer": "D",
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
          "text": "三总线中 UART 异步 2 线全双工无时钟线，靠波特率约定"
        },
        {
          "key": "B",
          "text": "三总线中 SPI 同步 4 线全双工速率高，用 CS 选择从机"
        },
        {
          "key": "C",
          "text": "三总线都需要独立片选线和地址，三者的通信机制完全相同"
        },
        {
          "key": "D",
          "text": "三总线中 I2C 同步 2 线半双工开漏，靠地址寻址"
        }
      ],
      "answer": [
        "A",
        "B",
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
          "text": "DMA 把数据交给 CPU，由 CPU 一个字节一个字节地处理搬运"
        },
        {
          "key": "B",
          "text": "DMA 是一种高速串行通信协议，用于外设之间传数据"
        },
        {
          "key": "C",
          "text": "DMA 只能读取 Flash 内容，不能连接和访问外设"
        },
        {
          "key": "D",
          "text": "DMA 经总线直接在内存与外设间搬运数据，不需 CPU 逐字节参与"
        }
      ],
      "answer": "D",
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
          "text": "DMA 配置要素含地址是否自增、外设触发源和通道优先级"
        },
        {
          "key": "B",
          "text": "DMA 配置要素含数据的奇偶校验方式，用于保证传输正确性"
        },
        {
          "key": "C",
          "text": "DMA 配置要素含源地址、目标地址和传输数据量次数"
        },
        {
          "key": "D",
          "text": "DMA 配置要素含传输方向和数据宽度（8/16/32 位）"
        }
      ],
      "answer": "B",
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
          "text": "DMA+IDLE 方式可以让波特率自动适配，无需提前进行相关配置"
        },
        {
          "key": "B",
          "text": "DMA+IDLE 方式完全不需要任何中断，全部过程都由硬件自动完成处理"
        },
        {
          "key": "C",
          "text": "DMA+IDLE 方式能自动解析协议的内容并生成需要回复的数据"
        },
        {
          "key": "D",
          "text": "DMA+IDLE 中 DMA 自动搬字节，IDLE 检测帧结束再处理，丢字节少"
        }
      ],
      "answer": "D",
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
          "text": "总线竞争会直接损坏正在传输的数据，导致数据错误"
        },
        {
          "key": "B",
          "text": "总线竞争时 CPU 短暂等待，DMA 优先级和循环仲裁决定谁先用"
        },
        {
          "key": "C",
          "text": "总线竞争不会发生，DMA 有独立物理总线不与 CPU 冲突"
        },
        {
          "key": "D",
          "text": "总线竞争时 CPU 一定优先，DMA 永久暂停不再传输"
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
          "text": "PSC 先把总线时钟分频，ARR 设上限，计到 ARR 就产生更新事件"
        },
        {
          "key": "B",
          "text": "PSC 与 ARR 中，ARR 负责分频，PSC 负责设定计数上限"
        },
        {
          "key": "C",
          "text": "PSC 与 ARR 都只是标志位，不影响定时器的周期"
        },
        {
          "key": "D",
          "text": "PSC 与 ARR 中，PSC 用来直接输出 PWM 电平信号"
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
          "text": "IWDG 与低功耗中，低功耗模式会让 CPU 全速运行提高性能"
        },
        {
          "key": "B",
          "text": "IWDG 与低功耗中，看门狗能自动修复代码错误，无需喂狗"
        },
        {
          "key": "C",
          "text": "IWDG 与低功耗中，IWDG 用主总线时钟，休眠时立即停止"
        },
        {
          "key": "D",
          "text": "IWDG 与低功耗中，IWDG 用独立 LSI 需喂狗，低功耗关时钟降功耗"
        }
      ],
      "answer": "D",
      "explanation": "**看门狗防止程序跑飞/死锁。** IWDG 时钟来自独立 LSI，即使主时钟出问题仍在跑；正常程序必须在超时前重装载（喂狗），一旦卡死喂不了，硬件自动复位系统。\n\n**低功耗模式**（Sleep/Stop/Standby）逐级关闭 CPU 时钟、外设和调压器，靠中断/唤醒事件恢复，用停掉时钟换取低功耗，适合电池设备。\n\n注意我误加了一个空字段，合并前会清理。",
      "difficulty": 2,
      "tags": [
        "看门狗",
        "IWDG",
        "低功耗",
        "喂狗"
      ]
    }
  ]
};