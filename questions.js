window.QUESTION_DATA = {
  "meta": {
    "version": "1.0.0",
    "title": "嵌入式/Linux驱动刷题册",
    "updatedAt": "2026-11-30"
  },
  "categories": [
    "C语言",
    "Linux驱动",
    "操作系统",
    "单片机硬件"
  ],
  "questions": [
    {
      "id": "c-001",
      "category": "C语言",
      "type": "single",
      "difficulty": 2,
      "tags": ["指针", "const"],
      "question": "对于声明 `int *const p;`，下列说法正确的是？",
      "options": [
        { "key": "A", "text": "`p` 指向的 `int` 数据是常量，不能通过 `p` 修改数据，但 `p` 可以改指向" },
        { "key": "B", "text": "`p` 本身是常量指针，不能再指向别的变量，但可以修改它所指向的数据" },
        { "key": "C", "text": "`p` 和它指向的数据都不可修改" },
        { "key": "D", "text": "该声明语法错误，编译不通过" }
      ],
      "answer": "B",
      "explanation": "const 修饰的是紧跟其后的 `*p` 还是 `p`，决定了谁不可改：\n\n```c\nint a = 10, b = 20;\nint *const p = &a;   // const 修饰 p：指针本身只读\n*p = 30;             // OK：可以修改指向的内容\n// p = &b;           // 编译报错：assignment of read-only variable 'p'\n```\n\n对比记忆：`const int *p` 是「指向常量的指针」，`int *const p` 是「常量指针」。\n\n指针本质就是一个存放地址的变量，`*p = 30` 编译后在 ARM 上大致对应：\n\n```asm\nLDR R0, =p      ; R0 取出 p 中存放的地址\nMOV R1, #30\nSTR R1, [R0]    ; 寄存器间接寻址：把 30 写入该地址\n```"
    },
    {
      "id": "ld-001",
      "category": "Linux驱动",
      "type": "multiple",
      "difficulty": 3,
      "tags": ["中断上下文", "睡眠", "自旋锁"],
      "question": "在硬中断处理函数（hardirq 上下文）中，下列哪些操作是**不允许**的？",
      "options": [
        { "key": "A", "text": "调用 `kmalloc(..., GFP_KERNEL)` 分配内存" },
        { "key": "B", "text": "调用 `schedule()` 主动让出 CPU" },
        { "key": "C", "text": "通过 `readl()` / `writel()` 读写外设寄存器" },
        { "key": "D", "text": "使用 `mutex_lock()` 获取互斥锁" }
      ],
      "answer": ["A", "B", "D"],
      "explanation": "硬中断上下文没有进程实体，**任何可能导致睡眠/调度的操作都是非法的**，一睡就没人能把它唤醒。\n\n- A 错：`GFP_KERNEL` 内存不足时会回收、睡眠；中断里只能用 `GFP_ATOMIC`。\n- B 错：不能主动调度，中断只能尽快执行完返回。\n- C 对：读写 MMIO 寄存器是中断处理的常规操作，不睡眠。\n- D 错：`mutex` 竞争时会睡眠；中断里保护临界区只能用自旋锁：\n\n```c\n// 中断上下文正确写法：自旋锁，绝不睡眠\nspin_lock(&dev->lock);\nwritel(val, dev->base + REG_DATA);\nspin_unlock(&dev->lock);\n```\n\n记忆口诀：中断上下文「不调度、不睡眠、不拿 mutex」，耗时工作往后丢给 tasklet / 软中断 / threaded IRQ。"
    },
    {
      "id": "ld-002",
      "category": "Linux驱动",
      "type": "text",
      "difficulty": 1,
      "tags": ["设备树", "platform驱动", "匹配"],
      "question": "设备树节点中，用于与 platform 驱动进行匹配的字符串属性名是什么？",
      "options": null,
      "answer": ["compatible"],
      "explanation": "设备树靠节点的 `compatible` 属性存放「厂商,设备名」形式的匹配串，驱动里用 `of_match_table` 对应：\n\n```dts\n&usart1 {\n    compatible = \"st,stm32-uart\";   // 就是这个属性\n    reg = <0x40011000 0x400>;\n    interrupts = <37>;\n    status = \"okay\";\n};\n```\n\n```c\nstatic const struct of_device_id stm32_uart_of_match[] = {\n    { .compatible = \"st,stm32-uart\" },\n    { /* sentinel */ }\n};\n\nstatic struct platform_driver stm32_uart_driver = {\n    .probe  = stm32_uart_probe,\n    .driver = {\n        .name = \"stm32-uart\",\n        .of_match_table = stm32_uart_of_match,\n    },\n};\nmodule_platform_driver(stm32_uart_driver);\n```\n\n匹配流程：内核展开设备树 → 生成 platform_device → bus 层比对两边的 `compatible` → 命中则调用驱动的 `probe()`。"
    }
  ]
}

