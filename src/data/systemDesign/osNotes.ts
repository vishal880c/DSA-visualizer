import type { CsChapter } from './types';

export const OS_CHAPTERS: CsChapter[] = [
  {
    id: 'os-architecture-syscalls',
    track: 'os',
    number: '01',
    title: 'OS Architecture, Kernel Mode, System Calls & Booting',
    readMin: 8,
    overview:
      'An Operating System (OS) is the system software sitting between computer hardware and user applications. It manages CPU time, memory, storage, and I/O devices securely while giving programs a clean, isolated abstraction.',
    sections: [
      {
        heading: 'Dual-Mode Operation (User Mode vs Kernel Mode)',
        body: 'Modern CPUs include a hardware mode bit (1 = User Mode, 0 = Kernel Mode). Applications execute in User Mode so a buggy program cannot directly touch hardware, interrupt tables, or another process’s RAM. Privileged instructions (like halting the CPU, modifying page tables, or writing directly to disk controllers) are allowed only in Kernel Mode.',
        bullets: [
          'Trap / Software Interrupt transitions CPU cleanly from User Mode → Kernel Mode.',
          'System calls are the controlled API gateway into kernel services (open, read, write, fork, exec, wait, mmap, socket).',
          'Interrupts (hardware events like keyboard/disk) and Exceptions (divide-by-zero, page fault) also switch to Kernel Mode.',
        ],
      },
      {
        heading: 'OS Kernel Architectures',
        body: 'Different OS kernels organize services based on performance versus fault isolation trade-offs.',
        bullets: [
          'Monolithic Kernel (Linux, Unix): file system, scheduler, drivers, and IPC all run in kernel space — very fast, but one driver bug can crash the system.',
          'Microkernel (QNX, Minix, seL4): only minimal IPC, scheduling, and address-space primitives stay in kernel; drivers run in user space — high reliability, higher IPC overhead.',
          'Hybrid Kernel (Windows NT, macOS XNU): combines microkernel modularity with critical subsystems in kernel space for speed.',
        ],
      },
      {
        heading: 'How a Computer Boots',
        body: 'Power On → CPU jumps to BIOS/UEFI firmware in ROM → POST (Power-On Self-Test) checks RAM & devices → Bootloader (e.g., GRUB) loads the OS Kernel into RAM → Kernel initializes scheduler, memory manager, and drivers → starts init / systemd (PID 1) → launches login shell & user services.',
      },
    ],
    keyPoints: [
      'A system call switches context to Kernel Mode, executes a vetted kernel routine, and switches back to User Mode.',
      'Library functions like printf() run in user space and internally batch calls before invoking write() syscall.',
      'Categories of syscalls: Process Control (fork/exec/exit), File Management (open/read/close), Device Management, Information Maintenance, Communication (pipe/socket).',
      'BIOS uses MBR (max 2 TB disk); modern UEFI uses GPT (larger disks, faster boot, Secure Boot).',
    ],
    diagramTitle: 'User Space ↔ Kernel Space Boundary',
    diagram: `+--------------------------------------------------------+
|  USER SPACE (mode bit = 1)                             |
|  [ App ] ---> [ glibc: printf() / fopen() ]            |
+------------------------|-------------------------------+
                         |  syscall trap (int 0x80 / syscall)
                         v
+--------------------------------------------------------+
|  KERNEL SPACE (mode bit = 0)                           |
|  [ Syscall Dispatch Table ]                            |
|  [ Scheduler ] [ Virtual Mem ] [ VFS ] [ Network ]     |
+------------------------|-------------------------------+
                         v
              [ CPU / RAM / SSD / NIC ]`,
    table: {
      title: 'Kernel Architecture Comparison',
      headers: ['Architecture', 'Speed', 'Isolation', 'Examples'],
      rows: [
        ['Monolithic', 'Very High (direct calls)', 'Low (single address space)', 'Linux, FreeBSD'],
        ['Microkernel', 'Moderate (IPC overhead)', 'Very High (user-space drivers)', 'Minix, QNX, seL4'],
        ['Hybrid', 'High', 'Moderate', 'Windows NT, macOS XNU'],
      ],
    },
    pitfalls: [
      'Confusing printf() (C standard library wrapper in user space) with write() (actual OS system call).',
      'Assuming User/Kernel mode switch is a full process context switch — a syscall is cheaper because page tables usually stay the same.',
    ],
    qaList: [
      {
        question: 'Why does a CPU need dual-mode operation?',
        answer:
          'To protect the OS and other running programs from rogue or buggy user code. Without hardware enforcement of Kernel Mode, any program could overwrite kernel memory, disable interrupts, or read another user’s data directly.',
      },
      {
        question: 'What is the difference between a trap, an interrupt, and an exception?',
        answer:
          'Hardware interrupts are asynchronous signals from external devices (timer, disk, keyboard). Exceptions are synchronous errors triggered by instructions (page fault, divide-by-zero). Traps are intentional synchronous software interrupts used to invoke system calls.',
      },
    ],
  },
  {
    id: 'os-processes-pcb',
    track: 'os',
    number: '02',
    title: 'Processes, PCB, Lifecycle, fork() & Zombie/Orphan',
    readMin: 9,
    overview:
      'A process is a program in execution with its own private virtual address space, open file descriptors, credentials, and execution state. The OS tracks every process using a Process Control Block (PCB).',
    sections: [
      {
        heading: 'Process Memory Layout',
        body: 'Each process gets an isolated virtual memory layout organized from low to high addresses:',
        bullets: [
          'Text (Code): read-only machine instructions, sharable across instances of the same binary.',
          'Data: initialized global and static variables.',
          'BSS (Block Started by Symbol): uninitialized global/static variables, zero-initialized at startup.',
          'Heap: dynamically allocated memory (malloc / new), grows upward toward higher addresses.',
          'Stack: function frames, local variables, return addresses — grows downward toward lower addresses.',
        ],
      },
      {
        heading: 'Process States (5-State & 7-State Model)',
        body: 'A process moves through well-defined lifecycle states managed by three schedulers: Long-Term (job admission), Medium-Term (swapping to disk), and Short-Term (CPU dispatcher).',
        bullets: [
          'New → Ready (admitted into RAM ready queue).',
          'Ready → Running (Short-Term scheduler dispatches CPU).',
          'Running → Waiting/Blocked (requests I/O or waits on a lock/event).',
          'Waiting → Ready (I/O completes). Running → Ready (timer quantum expired / preempted).',
          'Running → Terminated (exit() called; PCB retained until parent calls wait()).',
          'Suspended Ready / Suspended Waiting: swapped out to disk by Medium-Term scheduler to relieve RAM pressure.',
        ],
      },
      {
        heading: 'fork(), exec(), wait(), Zombie & Orphan',
        body: 'Unix creates processes via fork() which clones the caller (returns 0 to child, child PID to parent). Modern kernels use Copy-on-Write (CoW) so physical pages are copied only when modified. Calling exec() replaces the process image with a brand-new executable without changing PID.',
        bullets: [
          'Zombie Process (Defunct): child terminated, but parent has NOT yet called wait() to read its exit code, so its PCB entry stays in the process table.',
          'Orphan Process: parent terminated before child; kernel immediately re-parents the child to init / systemd (PID 1) which eventually reaps it.',
        ],
      },
    ],
    formula: 'If fork() is called n times sequentially in a loop with no exit: total processes = 2^n (new children = 2^n - 1).',
    diagramTitle: '5-State Process Lifecycle',
    diagram: `            admit                 dispatch
  [ NEW ] ---------> [ READY ] --------------> [ RUNNING ] ---> [ TERMINATED ]
                       ^   ^                        |   |
                       |   +--- time quantum -------+   |
                       |        expired                 | I/O or lock wait
                       +---- I/O done --- [ WAITING ] <-+`,
    codeTitle: 'fork() + wait() Output Pattern (C)',
    codeLang: 'c',
    code: `#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>

int main() {
    pid_t pid = fork();
    if (pid == 0) {
        printf("Child PID=%d, Parent=%d\\n", getpid(), getppid());
    } else if (pid > 0) {
        wait(NULL); // prevents zombie process!
        printf("Parent PID=%d reaped child %d\\n", getpid(), pid);
    }
    return 0;
}`,
    keyPoints: [
      'PCB stores PID, state, program counter, CPU registers, scheduling priority, memory/page-table pointers, and open file descriptors.',
      'Context switch saves the current PCB and loads the next PCB — pure overhead with no useful user work done.',
      'fork() uses Copy-on-Write (CoW), making fork + exec fast even for large memory processes.',
      'Too many zombie processes exhaust the OS PID table and block creation of new processes.',
    ],
    table: {
      title: 'Zombie vs Orphan Process',
      headers: ['Aspect', 'Zombie Process', 'Orphan Process'],
      rows: [
        ['Who exited first?', 'Child exited first', 'Parent exited first'],
        ['Status', 'Dead, awaiting wait() reap', 'Still executing normally'],
        ['Adopted by', 'Remains under parent', 'init / systemd (PID 1)'],
        ['Risk', 'Leaks PID table slots', 'Harmless (reaped by PID 1)'],
      ],
    },
    qaList: [
      {
        question: 'If a program runs fork(); fork(); fork(); printf("hi"); how many times is "hi" printed?',
        answer:
          '8 times (2^3). Each fork() doubles the number of active processes executing the remaining statements.',
      },
      {
        question: 'Can you kill a zombie process with kill -9?',
        answer:
          'No — a zombie is already dead! You must signal or fix its parent process to call wait(), or kill the parent so PID 1 adopts and reaps the zombie.',
      },
    ],
  },
  {
    id: 'os-threads-multithreading',
    track: 'os',
    number: '03',
    title: 'Threads, Multithreading Models & Context Switching',
    readMin: 7,
    overview:
      'A thread is the smallest unit of CPU execution inside a process. Sibling threads share Code, Data, Heap, and open files, while each owns a private Stack, Registers, and Program Counter.',
    sections: [
      {
        heading: 'User-Level vs Kernel-Level Threads',
        body: 'Threads can be managed purely in user space (green threads/fibers) or directly scheduled by the OS kernel.',
        bullets: [
          'User-Level Threads (ULT): fast creation/switch (no kernel trap), custom scheduling — but one blocking syscall can stall the whole process, and true multi-core parallelism is limited.',
          'Kernel-Level Threads (KLT): OS schedules each thread independently across CPU cores; blocking in one thread doesn’t halt others — slightly higher switch cost.',
        ],
      },
      {
        heading: 'Multithreading Mapping Models',
        body: 'How user threads map onto kernel threads defines scalability:',
        bullets: [
          'Many-to-One (N:1): all user threads share 1 kernel thread. Fast switch, zero multi-core parallelism.',
          'One-to-One (1:1): each user thread maps to 1 kernel thread (Linux pthreads, classic Java threads, Windows). Best multi-core parallelism, limited by OS thread overhead.',
          'Many-to-Many (M:N): multiplexes M lightweight user tasks onto N kernel worker threads (Go goroutines, Java 21+ Virtual Threads / Project Loom, Kotlin Coroutines).',
        ],
      },
    ],
    keyPoints: [
      'Shared per process: Text, Data, BSS, Heap, Open Files, Signals, Virtual Address Space.',
      'Private per thread: Stack, CPU Registers, Program Counter (PC), Thread ID, Thread-Local Storage (TLS).',
      'Thread context switch skips changing the CR3/page-table pointer and preserves TLB entries — much faster than process context switch.',
      'Concurrency = dealing with multiple tasks at once (interleaving); Parallelism = executing multiple tasks simultaneously across CPU cores.',
    ],
    table: {
      title: 'Process vs Thread Summary',
      headers: ['Dimension', 'Process', 'Thread'],
      rows: [
        ['Address Space', 'Isolated', 'Shared with sibling threads'],
        ['Creation & Switch', 'Expensive', 'Lightweight & fast'],
        ['Communication', 'IPC (pipes/sockets/shm)', 'Shared memory + locks'],
        ['Crash Impact', 'Contained to process', 'Can terminate entire process'],
      ],
    },
    qaList: [
      {
        question: 'Why are virtual threads / goroutines able to scale to millions while OS threads stop at a few thousand?',
        answer:
          'Each OS thread reserves ~1–8 MB of fixed stack and incurs kernel scheduling overhead. Virtual threads / goroutines start with tiny growable stacks (a few KB) and park/unpark cheaply in user space onto a small pool of OS carrier threads.',
      },
      {
        question: 'What is false sharing in multi-core CPUs?',
        answer:
          'When two threads on different cores repeatedly update separate variables that happen to sit on the same 64-byte CPU cache line, cache coherency invalidates the whole line continuously, destroying performance. Padding variables to separate cache lines fixes it.',
      },
    ],
  },
  {
    id: 'os-cpu-scheduling',
    track: 'os',
    number: '04',
    title: 'CPU Scheduling Algorithms & Numerical Formulas',
    readMin: 9,
    overview:
      'CPU Scheduling decides which ready process runs next on a core. Good schedulers balance high CPU utilization and throughput against low waiting, turnaround, and response times while preventing starvation.',
    sections: [
      {
        heading: 'Core Scheduling Metrics',
        body: 'Interview and GATE numericals always evaluate these four formulas from a Gantt chart:',
        bullets: [
          'Arrival Time (AT): when the process enters the Ready queue.',
          'Burst Time (BT): total CPU time required.',
          'Completion Time (CT): when the process finishes execution.',
          'Turnaround Time (TAT) = CT − AT. Waiting Time (WT) = TAT − BT. Response Time (RT) = First CPU start − AT.',
        ],
      },
      {
        heading: 'Preemptive vs Non-Preemptive Algorithms',
        body: 'Non-preemptive algorithms let a running process keep the CPU until it blocks or finishes. Preemptive algorithms can interrupt a running process when a higher-priority task arrives or a time quantum expires.',
        bullets: [
          'FCFS: FIFO order. Simple, fair, zero starvation — suffers from Convoy Effect (short jobs stuck behind one huge CPU-bound job).',
          'SJF (Non-preemptive) & SRTF (Preemptive SJF): provably minimize average waiting time — require knowing/estimating future burst time (exponential averaging) and can starve long jobs.',
          'Round Robin (RR): fixed time quantum q. Best for interactive/time-sharing systems. Too large q → behaves like FCFS; too small q → excessive context-switch overhead.',
          'Priority Scheduling: runs highest priority first. Starvation solved via Aging (boost priority of long-waiting processes).',
          'MLFQ (Multi-Level Feedback Queue): used in real OSes — promotes interactive/short jobs to higher-priority short-quantum queues and demotes CPU hogs downward.',
        ],
      },
    ],
    formula: 'TAT = CT - AT   |   WT = TAT - BT   |   RT = FirstStart - AT   |   Throughput = N / TotalTime',
    diagramTitle: 'Example Gantt Chart (RR, q = 2; P1: AT=0 BT=4, P2: AT=1 BT=3)',
    diagram: `0     2     4     5     7
| P1  | P2  | P1  | P2  |
CT(P1) = 5  -> TAT = 5-0 = 5,  WT = 5-4 = 1
CT(P2) = 7  -> TAT = 7-1 = 6,  WT = 6-3 = 3
Avg WT = (1 + 3) / 2 = 2.0`,
    table: {
      title: 'CPU Scheduling Comparison',
      headers: ['Algorithm', 'Preemptive?', 'Starvation?', 'Key Strength / Weakness'],
      rows: [
        ['FCFS', 'No', 'No', 'Simple / Convoy Effect'],
        ['SJF', 'No', 'Yes', 'Optimal avg WT for non-preemptive / predicts BT'],
        ['SRTF', 'Yes', 'Yes', 'Globally minimum avg WT / can starve long jobs'],
        ['Round Robin', 'Yes', 'No', 'Great response time / sensitive to quantum size'],
        ['Priority', 'Both', 'Yes (use Aging)', 'Respects urgency / starvation risk'],
        ['MLFQ', 'Yes', 'No (aging/boost)', 'Real-world OS default (adapts to burst behavior)'],
      ],
    },
    keyPoints: [
      'SRTF gives the provably minimum average waiting time across all scheduling algorithms.',
      'In non-preemptive scheduling, Response Time equals Waiting Time; in preemptive scheduling, Response Time can be much smaller than Waiting Time.',
      'Round Robin with a tiny time quantum causes high context-switch overhead; with a huge quantum it degrades to FCFS.',
      'Aging prevents starvation in Priority scheduling by gradually boosting long-waiting processes.',
    ],
    pitfalls: [
      'Forgetting to subtract Arrival Time (AT) when calculating TAT, or forgetting that WT = TAT − BT (not FirstStart − AT for preemptive scheduling!).',
      'In Round Robin, always enqueue newly arriving processes before re-enqueueing the preempted process if an arrival matches quantum end.',
    ],
    qaList: [
      {
        question: 'How does Linux schedule processes in practice?',
        answer:
          'Modern Linux uses EEVDF (Earliest Eligible Virtual Deadline First, replacing CFS), tracking virtual runtime in a red-black tree to guarantee fair CPU share proportional to process weights/nice values.',
      },
      {
        question: 'Why does SJF need exponential averaging in real systems?',
        answer:
          'Because the OS cannot know a process’s exact next CPU burst in advance. It predicts τ(n+1) = α·t(n) + (1−α)·τ(n), blending the most recent burst with historical predictions.',
      },
    ],
  },
  {
    id: 'os-synchronization-semaphores',
    track: 'os',
    number: '05',
    title: 'Synchronization, Mutex, Semaphores & Classic Problems',
    readMin: 10,
    overview:
      'When multiple threads read and modify shared state concurrently without coordination, execution order determines the outcome — causing race conditions. Synchronization primitives enforce safe ordering and mutual exclusion.',
    sections: [
      {
        heading: 'The Critical Section Problem (3 Requirements)',
        body: 'Any valid solution to the critical section problem must satisfy all three rules:',
        bullets: [
          'Mutual Exclusion: at most one thread can execute inside the critical section at a time.',
          'Progress: if no thread is inside, only threads wishing to enter decide who enters next (no indefinite postponement from outsiders).',
          'Bounded Waiting: there is a finite upper bound on how many times other threads can bypass a waiting thread.',
        ],
      },
      {
        heading: 'Hardware & Software Primitives',
        body: 'OS locks are built on atomic CPU instructions (Test-and-Set, Compare-and-Swap / CAS, Fetch-and-Add).',
        bullets: [
          'Mutex (Mutual Exclusion Lock): binary lock with ownership — only the thread that locked it may unlock it.',
          'Counting Semaphore: integer counter with atomic wait()/P() (decrement; block if < 0) and signal()/V() (increment; wake waiter). Used for resource pools and signaling.',
          'Monitor / Condition Variable: high-level construct (e.g., Java synchronized + wait()/notifyAll()) bundling shared data, mutex, and condition wait queues.',
          'Spinlock: busy-waits in a loop burning CPU; fast only on multi-core CPUs when lock hold time is shorter than a context switch.',
        ],
      },
      {
        heading: 'Three Classic Synchronization Problems',
        body: 'Know the invariant and deadlock pitfall for all three:',
        bullets: [
          'Producer-Consumer (Bounded Buffer): uses empty = N, full = 0, and mutex = 1. Always call wait(empty/full) BEFORE locking mutex to prevent deadlock.',
          'Readers-Writers: multiple readers allowed concurrently; writers require exclusive access. Protect readCount with mutex and gate writers with rw_mutex (watch writer starvation!).',
          'Dining Philosophers: 5 philosophers, 5 forks. Deadlock occurs if all pick left fork simultaneously. Fix by odd/even ordering, picking both forks atomically, or limiting table seats to 4.',
        ],
      },
    ],
    codeTitle: 'Producer-Consumer (Deadlock-Free Order)',
    codeLang: 'text',
    code: `semaphore empty = N;   // free slots
semaphore full  = 0;   // filled slots
mutex lock      = 1;

Producer:
  wait(empty);        // MUST come before lock()
  lock(lock);
    buffer.push(item);
  unlock(lock);
  signal(full);

Consumer:
  wait(full);         // MUST come before lock()
  lock(lock);
    item = buffer.pop();
  unlock(lock);
  signal(empty);`,
    keyPoints: [
      'Race condition happens when final result depends on non-deterministic thread interleaving (e.g., count++ is really LOAD, ADD, STORE).',
      'Priority Inversion: low-priority task holds lock needed by high-priority task while medium-priority task preempts it. Solved via Priority Inheritance.',
      'Re-entrant / Recursive Mutex lets the same thread re-acquire a lock it already owns without self-deadlocking.',
    ],
    table: {
      title: 'Mutex vs Binary Semaphore',
      headers: ['Feature', 'Mutex', 'Binary Semaphore'],
      rows: [
        ['Ownership', 'Yes (owner must unlock)', 'No (any thread can signal)'],
        ['Primary Use', 'Protecting critical section', 'Signaling / ordering between threads'],
        ['Priority Inheritance', 'Supported', 'Generally not supported'],
      ],
    },
    qaList: [
      {
        question: 'Why must wait(empty) happen before lock(mutex) in Producer-Consumer?',
        answer:
          'If Producer locks mutex first when the buffer is full and then blocks on wait(empty), it goes to sleep while still holding mutex. Consumer can never acquire mutex to pop an item and signal empty — instant deadlock.',
      },
      {
        question: 'What is the ABA problem in lock-free Compare-And-Swap (CAS)?',
        answer:
          'Thread 1 reads value A, gets preempted, Thread 2 changes A → B → A, and Thread 1’s CAS succeeds assuming nothing changed. Solved using versioned/stamped references (e.g., AtomicStampedReference in Java).',
      },
    ],
  },
  {
    id: 'os-deadlocks-bankers',
    track: 'os',
    number: '06',
    title: 'Deadlocks: Coffman Conditions, Prevention & Banker’s Algorithm',
    readMin: 8,
    overview:
      'A deadlock happens when a set of processes are permanently blocked because each holds a resource needed by another process in the set. You must know the 4 necessary conditions and the 4 handling strategies.',
    sections: [
      {
        heading: 'Four Necessary Coffman Conditions',
        body: 'Deadlock can occur ONLY if all four hold simultaneously:',
        bullets: [
          'Mutual Exclusion: at least one resource is non-sharable.',
          'Hold and Wait: a process holds one resource while waiting for another.',
          'No Preemption: resources cannot be forcibly taken away; must be voluntarily released.',
          'Circular Wait: closed chain P0 → P1 → ... → Pn → P0 waiting for each other’s resources.',
        ],
      },
      {
        heading: 'Four Deadlock Handling Strategies',
        body: 'OSes and applications pick the right trade-off:',
        bullets: [
          'Prevention: break at least one Coffman condition (most practical: enforce a strict global lock ordering to eliminate Circular Wait).',
          'Avoidance (Banker’s Algorithm): check before granting a request whether the system remains in a Safe State (where at least one execution sequence lets all processes finish). Need[i] = Max[i] − Allocation[i].',
          'Detection & Recovery: periodically inspect Wait-For Graph (single instance) for cycles or run Banker-style check (multi-instance). Recover by aborting processes or preempting resources.',
          'Ignorance (Ostrich Algorithm): assume deadlocks are rare enough to ignore (used by Linux/Windows desktop kernels to avoid heavy runtime overhead).',
        ],
      },
    ],
    formula: 'Need[i][j] = Max[i][j] - Allocation[i][j]   |   Safe iff Need[i] <= Work for some ordering',
    diagramTitle: 'Resource Allocation Graph Cycle (Deadlock)',
    diagram: `   [ P1 ] ---requests---> ( R1 ) ---held by---> [ P2 ]
     ^                                            |
     |                                         requests
     +---held by--- ( R2 ) <----------------------+`,
    keyPoints: [
      'In a single-instance Resource Allocation Graph, a cycle is BOTH necessary and sufficient for deadlock. For multi-instance resources, a cycle is necessary but NOT sufficient.',
      'Safe State guarantees NO deadlock. An Unsafe State does NOT mean deadlock already occurred — only that it might occur if processes request their max.',
      'Livelock: threads stay runnable and keep retrying/yielding to each other without making progress (fix with randomized backoff).',
      'Starvation: indefinite waiting due to unfair scheduling (fix with aging).',
    ],
    table: {
      title: 'Deadlock vs Livelock vs Starvation',
      headers: ['State', 'CPU Usage', 'Progress', 'Common Fix'],
      rows: [
        ['Deadlock', 'Blocked (0%)', 'Never', 'Global lock ordering / timeout'],
        ['Livelock', 'Active / Spinning', 'None', 'Randomized exponential backoff'],
        ['Starvation', 'Ready / Runnable', 'Delayed indefinitely', 'Aging / fair locks'],
      ],
    },
    qaList: [
      {
        question: 'If there are 3 processes each needing at most 4 instances of a resource, what is the minimum number of instances to guarantee no deadlock?',
        answer:
          '3 × (4 − 1) + 1 = 10 instances. Give every process one less than its max (9 total); the 10th instance lets at least one process finish and release all 4.',
      },
      {
        question: 'What is the time complexity of Banker’s Algorithm safety check?',
        answer:
          'O(m × n²), where n is the number of processes and m is the number of resource types.',
      },
    ],
  },
  {
    id: 'os-memory-paging',
    track: 'os',
    number: '07',
    title: 'Memory Management, Paging, Segmentation & Multi-Level Tables',
    readMin: 9,
    overview:
      'OS memory management maps each process’s logical addresses to physical RAM frames, enables protection and sharing, and minimizes wasted space (fragmentation).',
    sections: [
      {
        heading: 'Contiguous Allocation & Placement Strategies',
        body: 'Early systems placed entire processes into single contiguous RAM blocks, causing external fragmentation.',
        bullets: [
          'First Fit: pick the first hole big enough (fast).',
          'Best Fit: pick the smallest hole big enough (leaves tiny useless slivers).',
          'Worst Fit: pick the largest hole (leaves larger reusable leftovers).',
          'Compaction: shift allocated blocks together to coalesce free holes (expensive).',
        ],
      },
      {
        heading: 'Paging (Fixed-Size Blocks)',
        body: 'Paging divides logical memory into fixed-size Pages and physical RAM into equal-sized Frames (typically 4 KB). A Page Table maps Page # → Frame #. Eliminates external fragmentation completely; only the last page of a process can have small internal fragmentation (avg = PageSize / 2).',
      },
      {
        heading: 'Segmentation & Multi-Level Paging',
        body: 'Segmentation divides memory by logical units (Code, Stack, Heap, Data) with variable sizes, matching programmer views — suffers from external fragmentation. Modern 64-bit systems use Multi-Level Paging (e.g., x86-64 uses 4-level/5-level page tables) so unallocated virtual regions consume zero page-table RAM. Inverted Page Tables keep one entry per physical frame instead of per process.',
      },
    ],
    formula: 'Page Size = 2^d  |  Logical Addr Bits = p + d  |  Page Table Size = (#Pages) × (PTE Size)',
    diagramTitle: 'Paging Address Translation',
    diagram: `Logical Addr: [ Page # (p) | Offset (d) ]
                     |            |
                     v            |
             [ Page Table ]       |
             | p -> f     |       |
                     |            |
                     v            v
Physical Addr: [ Frame # (f) | Offset (d) ]`,
    table: {
      title: 'Paging vs Segmentation',
      headers: ['Property', 'Paging', 'Segmentation'],
      rows: [
        ['Block Size', 'Fixed (e.g., 4 KB)', 'Variable (logical unit)'],
        ['External Fragmentation', 'No', 'Yes'],
        ['Internal Fragmentation', 'Yes (last page only)', 'No'],
        ['Visible to Programmer?', 'No (hardware/OS)', 'Yes (Code/Stack/Heap)'],
      ],
    },
    keyPoints: [
      'Paging eliminates external fragmentation completely; only the last page of a process experiences internal fragmentation (~PageSize / 2 on average).',
      'Virtual and Physical addresses ALWAYS share the exact same Offset bits (d) because Page Size == Frame Size.',
      'Each Page Table Entry (PTE) stores Frame #, Valid/Present bit, Dirty/Modified bit, Reference bit, and RWX protection bits.',
    ],
    pitfalls: [
      'Using bytes instead of entries when computing page table size — always multiply (# of entries) × (bytes per PTE).',
      'Forgetting that Offset bits (d) remain identical between virtual and physical addresses.',
    ],
    qaList: [
      {
        question: 'A 32-bit virtual address space has 4 KB pages and 4-byte PTEs. What is the single-level page table size per process?',
        answer:
          'Page count = 2^32 / 2^12 = 2^20 pages (1M). Table size = 2^20 × 4 bytes = 4 MB per process. Multi-level paging avoids keeping all 4 MB allocated when a process uses only a few pages.',
      },
      {
        question: 'What is the main drawback of multi-level paging?',
        answer:
          'Each TLB miss requires multiple RAM lookups (e.g., 4 lookups for a 4-level table) instead of 1, making a high TLB hit ratio critical.',
      },
    ],
  },
  {
    id: 'os-virtual-memory-tlb',
    track: 'os',
    number: '08',
    title: 'Virtual Memory, TLB, Page Faults & Replacement Policies',
    readMin: 9,
    overview:
      'Virtual memory lets processes execute with only their active pages loaded in RAM (Demand Paging), giving isolated 64-bit address spaces and smooth disk-backed overflow.',
    sections: [
      {
        heading: 'TLB & Effective Memory Access Time (EMAT)',
        body: 'The Translation Lookaside Buffer (TLB) is an ultra-fast associative hardware cache storing recent Page → Frame mappings inside the MMU.',
        bullets: [
          'TLB Hit (rate h): read TLB (t) + read data from RAM (m).',
          'TLB Miss (rate 1−h): read TLB (t) + read Page Table in RAM (m) + read data from RAM (m).',
          'Tagged TLB includes ASID (Address Space ID) so context switches don’t always have to flush the whole TLB.',
        ],
      },
      {
        heading: 'Page Fault Handling Steps',
        body: 'If a page’s valid/present bit is 0: CPU traps to OS → OS checks if address is legal (else SIGSEGV) → finds a free frame (or evicts a victim page; writes back if dirty bit = 1) → schedules disk read → updates Page Table (valid = 1) → restarts the faulting instruction.',
      },
      {
        heading: 'Page Replacement Algorithms',
        body: 'When RAM is full, the OS picks a victim frame to evict:',
        bullets: [
          'FIFO: evict oldest loaded page. Simple queue, but suffers from Belady’s Anomaly (more frames can cause MORE page faults!).',
          'Optimal (Belady): evict page not used for the longest future time. Theoretical benchmark only.',
          'LRU (Least Recently Used): evict page unused longest. Strong temporal locality; immune to Belady’s Anomaly (stack algorithm).',
          'Clock / Second-Chance: circular pointer checks hardware reference bit (1 → clear to 0 & skip; 0 → evict). Practical Linux approximation of LRU.',
        ],
      },
    ],
    formula: 'EMAT (TLB) = h·(t + m) + (1 - h)·(t + 2m)   |   With Page Fault rate p: (1 - p)·m + p·S',
    keyPoints: [
      'Stack algorithms (LRU, Optimal) NEVER suffer from Belady’s Anomaly because frames kept with k capacity are always a subset of frames kept with k+1 capacity.',
      'Dirty (Modified) bit avoids writing unmodified read-only or clean pages back to disk on eviction.',
      'mmap() maps files directly into virtual memory so OS page cache handles reads/writes lazily.',
    ],
    table: {
      title: 'Page Replacement Summary',
      headers: ['Policy', 'Belady Anomaly?', 'Implementation Cost', 'Accuracy'],
      rows: [
        ['FIFO', 'Yes', 'Very Low (queue)', 'Low'],
        ['Optimal', 'No', 'Impossible online', 'Theoretical Best'],
        ['LRU', 'No', 'High (per-access update)', 'Very High'],
        ['Clock (2nd Chance)', 'No', 'Low (1 ref bit)', 'High (industry std)'],
      ],
    },
    qaList: [
      {
        question: 'If TLB access is 10 ns, RAM access is 100 ns, and TLB hit rate is 90%, what is EMAT?',
        answer:
          'EMAT = 0.9 × (10 + 100) + 0.1 × (10 + 200) = 99 + 21 = 120 ns (vs 200 ns with no TLB).',
      },
      {
        question: 'What is a minor vs major page fault?',
        answer:
          'A minor (soft) page fault finds the page already sitting in RAM (e.g., page cache or CoW zero-page) — just updates the page table. A major (hard) page fault must read the page from slow SSD/HDD disk.',
      },
    ],
  },
  {
    id: 'os-thrashing-disk-fs',
    track: 'os',
    number: '09',
    title: 'Thrashing, Disk Scheduling & File Systems (Inodes)',
    readMin: 8,
    overview:
      'When systems run out of RAM or perform heavy storage I/O, performance collapses unless the OS controls thrashing, schedules disk seeks smartly, and structures files reliably.',
    sections: [
      {
        heading: 'Thrashing & Working Set',
        body: 'Thrashing occurs when the combined Working Set of active processes exceeds physical RAM. Processes spend more time paging to/from disk than executing CPU instructions, causing CPU utilization to plummet. Fix by lowering the degree of multiprogramming (suspending processes), using Working-Set / Page-Fault Frequency (PFF) control, or adding RAM.',
      },
      {
        heading: 'Disk Scheduling Algorithms (Seek Time)',
        body: 'For HDDs, seek time dominates latency:',
        bullets: [
          'FCFS: serves requests in arrival order — fair, huge arm swings.',
          'SSTF (Shortest Seek Time First): serves closest track next — low avg seek, can starve distant tracks.',
          'SCAN (Elevator): sweeps end-to-end servicing requests in path, reverses at disk boundary.',
          'C-SCAN (Circular SCAN): sweeps one direction only and jumps back to 0 — much more uniform wait times.',
          'LOOK / C-LOOK: same as SCAN/C-SCAN, but reverses at the furthest pending request instead of going to empty disk edges.',
        ],
      },
      {
        heading: 'File Systems: Inodes, Hard vs Soft Links & Journaling',
        body: 'Unix file systems (ext4, XFS) separate filename (stored in directory entry) from metadata (stored in an Inode: owner, permissions, size, timestamps, direct/indirect data block pointers).',
        bullets: [
          'Hard Link: second directory entry pointing to the SAME inode number (refcount++). Survives deleting original name; cannot span filesystems or link directories.',
          'Symbolic (Soft) Link: tiny file storing a target pathname string. Can span filesystems; breaks (dangling link) if target is deleted.',
          'Journaling (ext4, NTFS): logs metadata changes in a write-ahead journal before applying them so crashes never corrupt directory trees.',
        ],
      },
    ],
    diagramTitle: 'Unix Inode Structure (Direct & Indirect Blocks)',
    diagram: `Directory:  "notes.pdf" ---> [ Inode #412 ]
                                |-> permissions, size, owner, mtime
                                |-> Direct Ptrs [0..11]  -> Data Blocks
                                |-> Single Indirect      -> Block of Ptrs
                                |-> Double Indirect      -> 2-level Ptr Tree`,
    keyPoints: [
      'A file’s data blocks are freed only when BOTH hard-link count == 0 AND open file descriptor count == 0.',
      'SSDs have zero mechanical seek time, so modern NVMe drives use simple multi-queue schedulers (kyber / none) instead of SCAN.',
      'Copy-on-Write filesystems (ZFS, Btrfs, APFS) provide instant snapshots and end-to-end checksums.',
    ],
    table: {
      title: 'Hard Link vs Symbolic (Soft) Link',
      headers: ['Feature', 'Hard Link', 'Soft Link'],
      rows: [
        ['Inode Number', 'Same inode as target', 'New separate inode'],
        ['Original Deleted', 'Data still accessible', 'Becomes dangling/broken link'],
        ['Cross-Partition?', 'No', 'Yes'],
        ['Link to Directory?', 'No (avoids cycles)', 'Yes'],
      ],
    },
    qaList: [
      {
        question: 'Why does CPU utilization suddenly rise when the OS adds processes, then collapse sharply?',
        answer:
          'Initially more processes keep the CPU busy during others’ I/O waits. Once active working sets exceed RAM, thrashing starts: processes trigger constant page faults, disk queues fill up, and the CPU sits idle waiting on paging I/O.',
      },
      {
        question: 'Why can you delete a huge log file in Linux and still see disk space "full" in df?',
        answer:
          'Because a running process still holds an open file descriptor to that inode! Disk blocks aren’t reclaimed until the process closes the descriptor or restarts.',
      },
    ],
  },
  {
    id: 'os-ipc-linux-cheatsheet',
    track: 'os',
    number: '10',
    title: 'IPC Mechanisms, Signals & Linux Interview Essentials',
    readMin: 7,
    overview:
      'Inter-Process Communication (IPC) lets isolated processes exchange data and coordinate work safely. Knowing when to pick pipes, shared memory, sockets, or signals is a staple systems interview question.',
    sections: [
      {
        heading: 'Core IPC Mechanisms',
        body: 'Ordered roughly from simplest to fastest / most distributed:',
        bullets: [
          'Anonymous Pipe (|): unidirectional byte stream between related processes (parent/child).',
          'Named Pipe (FIFO): exists in the filesystem; allows unrelated local processes to communicate.',
          'Message Queue: structured discrete messages with optional priorities; survives process crashes until consumed.',
          'Shared Memory (shm_open / mmap): FASTEST IPC — both processes map the same physical RAM pages (zero kernel copy after setup); requires mutex/semaphore sync.',
          'Unix Domain Sockets / TCP Sockets: full-duplex communication locally (Unix socket skips TCP stack) or across machines (TCP/UDP).',
        ],
      },
      {
        heading: 'Linux Signals You Must Know',
        body: 'Signals are asynchronous software notifications sent to processes.',
        bullets: [
          'SIGINT (2): Ctrl+C graceful interrupt (catchable).',
          'SIGTERM (15): polite shutdown request (catchable — lets apps flush DB/logs).',
          'SIGKILL (9): immediate kernel kill (CANNOT be caught, blocked, or ignored).',
          'SIGSEGV (11): invalid memory access / segmentation fault.',
          'SIGCHLD (17): notifies parent that child exited (reap with waitpid()).',
        ],
      },
    ],
    table: {
      title: 'IPC Mechanisms Comparison',
      headers: ['Mechanism', 'Speed', 'Scope', 'Sync Built-in?'],
      rows: [
        ['Pipe / FIFO', 'Fast', 'Local only', 'Yes (kernel buffer blocks)'],
        ['Message Queue', 'Fast', 'Local (POSIX/SysV)', 'Yes'],
        ['Shared Memory', 'Fastest (zero-copy)', 'Local only', 'No (add mutex/semaphore)'],
        ['Unix Domain Socket', 'Very Fast', 'Local only', 'Yes'],
        ['TCP Socket', 'Network-bound', 'Local & Remote', 'Yes'],
      ],
    },
    keyPoints: [
      'epoll (Linux) / kqueue (macOS) enables one event-loop thread (Nginx, Node.js, Redis) to handle 100k+ concurrent idle sockets in O(1) per ready event (unlike select/poll O(N) scans).',
      'SIGKILL (9) cannot be caught; always try SIGTERM (15) first in Docker/Kubernetes graceful shutdowns.',
      'Containers (Docker) are NOT VMs — they are regular Linux processes isolated with Namespaces (visibility) and cgroups (CPU/RAM limits).',
    ],
    qaList: [
      {
        question: 'Which IPC is fastest and why?',
        answer:
          'Shared Memory (mmap / shm_open) because after the OS maps the same physical pages into both processes’ virtual address spaces, data transfers happen directly in RAM with zero kernel-mode copying.',
      },
      {
        question: 'How do Containers differ from Virtual Machines?',
        answer:
          'VMs virtualize hardware and run a full separate guest OS kernel per VM via a hypervisor. Containers share the host Linux kernel and isolate processes using kernel Namespaces and cgroups — booting in milliseconds with tiny overhead.',
      },
    ],
  },
];
