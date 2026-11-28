/**
 * The home hero's book reader: which books it shows, and one page per chapter.
 *
 * Everything here is quoted from the books in ohara, never written for the
 * page. Each chapter title is the book's own (`book.yaml`, without its
 * "Chapter N:" prefix), and each page is one lesson from that chapter: its
 * title, a sentence or two and a code block copied exactly, backticks
 * included — the reader renders them as inline code.
 *
 * **Free text only.** Quotes come from outside the lesson's `<paid>` blocks,
 * because this page is public and cached. Check that before adding one.
 *
 * Covers, page counts and descriptions are not here: they come from the same
 * `/_api/books` listing the shelf renders, matched on `slug`.
 */
export interface ReaderPage {
  /** The chapter's title, as the book names it. */
  chapter: string
  /** The lesson the page is taken from; "Keep reading" goes there. */
  lesson: string
  heading: string
  paragraph: string
  /** At most 8 lines of at most 50 characters, so it fits without wrapping. */
  code?: { label: string, text: string }
  /** Only where the lesson itself describes the flow. */
  flow?: string[]
}

export interface ReaderBook {
  slug: string
  /** The tab's label. */
  tab: string
  pages: ReaderPage[]
}

export const readerBooks: ReaderBook[] = [
  {
    slug: 'rust-from-zero',
    tab: 'rust from zero',
    pages: [
      {
        chapter: 'Learning Rust',
        lesson: 'a-quick-look-at-rust',
        heading: 'A Quick Look at Rust',
        paragraph: 'The next sixteen lessons build rune. This one does not — it is the only pause in the book that exists purely to teach syntax.',
        code: {
          label: 'bash',
          text: '$ cargo run --example functions\nmasked: 8H#k••••••••••••\nstrong? true\nstrong? false',
        },
      },
      {
        chapter: 'The Solo Vault',
        lesson: 'encryption',
        heading: 'Encryption',
        paragraph: 'The user\'s master password is run through a key-derivation function with a per-vault salt to produce a 32-byte key.',
        code: {
          label: 'rust',
          text: 'let key = derive_key(password, &salt)?;\nlet blob = encrypt(&key, plaintext)?;\nlet recovered = decrypt(&key, &blob)?;',
        },
        flow: ['master password', 'key-derivation function', '32-byte key'],
      },
      {
        chapter: 'The Web Layer',
        lesson: 'the-web-server',
        heading: 'The Web Server',
        paragraph: 'Chapter 3 turns the same set of operations into a long-running HTTP server.',
        flow: ['request', 'decrypt', 'mutate', 're-encrypt', 'write back'],
      },
      {
        chapter: 'Ship It',
        lesson: 'testing',
        heading: 'Testing',
        paragraph: 'If the property fails for one, proptest shrinks the input to a minimal counter-example and reports it. The test that used to pin one corner of the input space now pins the whole space.',
      },
    ],
  },
  {
    slug: 'build-your-own-container',
    tab: 'container',
    pages: [
      {
        chapter: 'What a Container Is',
        lesson: 'containers-from-the-kernels-side',
        heading: 'Containers From the Kernel\'s Side',
        paragraph: 'So what is containerisation? It is running a program in an isolated environment on a shared kernel.',
      },
      {
        chapter: 'Rust Against the Kernel',
        lesson: 'what-unsafe-actually-promises',
        heading: 'What `unsafe` Actually Promises',
        paragraph: 'That is a program, and the first thing that program has to do is create a process in a new namespace.',
        code: {
          label: 'rust',
          text: 'pub unsafe fn clone(\n    cb: CloneCb<\'_>,\n    stack: &mut [u8],\n    flags: CloneFlags,\n    signal: Option<c_int>,\n) -> Result<Pid>',
        },
      },
      {
        chapter: 'The Spec Is the Test',
        lesson: 'four-statuses-and-a-file',
        heading: 'Four Statuses and a File',
        paragraph: 'Between those two invocations, everything the runtime knows has to live on disk.',
        code: {
          label: 'terminal',
          text: '$ runc create --bundle /bundle demo\n$ find /run/runc -maxdepth 3\n/run/runc\n/run/runc/demo\n/run/runc/demo/exec.fifo\n/run/runc/demo/state.json',
        },
      },
      {
        chapter: 'Namespaces, Created Correctly',
        lesson: 'namespaces-are-not-created-by-clone',
        heading: 'Namespaces Are Not Created by `clone`',
        paragraph: '`runc` and `youki` are built differently from each other and from this, and agree on the part that decides this page: neither puts a single `CLONE_NEW*` flag into `clone`.',
        code: {
          label: 'rust',
          text: 'for &flag in &plan.unshare_flags {\n    if libc::unshare(flag) != 0 {\n        die(sync, Errno::last_raw());\n    }\n}',
        },
      },
      {
        chapter: 'The Root Filesystem',
        lesson: 'a-root-of-its-own',
        heading: 'A Root of Its Own',
        paragraph: 'Page 19\'s container had a mount namespace whose events no longer reached the host, and it was still looking at the host\'s filesystem through it.',
        flow: ['mounts inside the rootfs', 'pivot_root(2)', 'old /'],
      },
      {
        chapter: 'cgroup v2 as an API',
        lesson: 'a-cgroup-is-a-directory-with-rules',
        heading: 'A Cgroup Is a Directory With Rules',
        paragraph: 'Before the container\'s init runs anything, it is put in a cgroup of its own, and everything it forks starts in that cgroup too.',
      },
      {
        chapter: 'Capabilities, Seccomp and Devices',
        lesson: 'the-five-capability-sets',
        heading: 'The Five Capability Sets',
        paragraph: 'Its container root had every capability the runtime had, forty of them, and made a device node it should not have been able to make. This page\'s runtime gives it the three it asked for, and `mknod` is refused.',
      },
    ],
  },
  {
    slug: 'os-fundamentals',
    tab: 'os',
    pages: [
      {
        chapter: 'Processes & Execution',
        lesson: 'fork-exec-and-process-creation',
        heading: 'fork(), exec(), and Process Creation',
        paragraph: 'Here is what might surprise you: Unix does not have a "create process" system call. Instead, it has two separate calls -- `fork()`, which duplicates an existing process, and `exec()`, which replaces a process\'s program with a different one.',
        code: {
          label: 'output',
          text: 'before fork: PID 4521\nafter fork: PID 4521, fork returned 4522\nafter fork: PID 4522, fork returned 0',
        },
        flow: ['fork()', 'exec()'],
      },
      {
        chapter: 'CPU Scheduling',
        lesson: 'the-scheduling-problem',
        heading: 'The Scheduling Problem',
        paragraph: 'At least 80% of the runnable set cannot run right now. Somebody has to choose who does, for how long, and what happens to the rest.',
        code: {
          label: 'bash',
          text: '$ cat /proc/loadavg\n0.47 0.58 0.63 2/1174 48291',
        },
      },
      {
        chapter: 'Memory Management',
        lesson: 'virtual-memory-illusion',
        heading: 'The Virtual Memory Illusion',
        paragraph: 'The processes are reading and writing to completely disjoint physical DRAM cells; they just happen to describe those cells with the same numbers.',
      },
      {
        chapter: 'Concurrency & Synchronization',
        lesson: 'concurrency-and-race-conditions',
        heading: 'Concurrency & Race Conditions',
        paragraph: 'Two threads. One shared integer. Each increments it a million times. You expect the final value to be two million.',
      },
      {
        chapter: 'File Systems',
        lesson: 'files-and-file-descriptors',
        heading: 'Files & File Descriptors',
        paragraph: 'This lesson is about what a file descriptor actually is, what the kernel data structures behind it look like, and why the same `read()` syscall works on a regular file, a network socket, and the kernel\'s pseudo-random number generator.',
      },
      {
        chapter: 'I/O & Storage',
        lesson: 'buffering-and-caching',
        heading: 'Buffering & Caching',
        paragraph: 'A `write()` syscall to a file usually doesn\'t touch disk. Return happens in microseconds; actual disk writes happen seconds later.',
      },
      {
        chapter: 'Virtualization & Containers',
        lesson: 'namespaces',
        heading: 'Linux Namespaces',
        paragraph: 'A container is not a thing the kernel knows about. The kernel doesn\'t have a "container" object.',
      },
    ],
  },
  {
    slug: 'go-intermediate',
    tab: 'go',
    pages: [
      {
        chapter: 'Concurrency',
        lesson: 'concurrency-model',
        heading: 'The Go Concurrency Model',
        paragraph: 'But the downloads are independent -- no file depends on another. If you could run them at the same time, you would finish in six seconds.',
        code: {
          label: 'go',
          text: 'go fetch("https://site1.com")\ngo fetch("https://site2.com")\ngo fetch("https://site3.com")\ngo fetch("https://site4.com")\ngo fetch("https://site5.com")\nfmt.Println("all fetches launched")',
        },
      },
      {
        chapter: 'Performance',
        lesson: 'memory-escape-analysis',
        heading: 'Memory & Escape Analysis',
        paragraph: 'Every allocation has a cost. When your function creates a variable, Go decides where that variable lives—on the stack or the heap.',
      },
      {
        chapter: 'Advanced Language Features',
        lesson: 'code-generation',
        heading: 'Code Generation',
        paragraph: 'Code generation is its compile-time cousin: instead of examining types while your program runs, you examine them during development and generate specialized source code before compilation.',
        code: {
          label: 'go',
          text: 'type Status int\n\nconst (\n    Pending Status = iota\n    Active\n    Completed\n    Cancelled\n)',
        },
      },
    ],
  },
]

/** Which book the reader opens on. */
export const readerDefault = 'build-your-own-container'
