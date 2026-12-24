---
title: Deepest branch
difficulty: easy
language: isl
topics: [general-trees]
points: 15
order: 2
---

A folder holds a list of subfolders, which can hold subfolders of their own:

```racket
(define-struct folder (name subs))
;; A Folder is a (make-folder Str (listof Folder))
```

Write `folder-depth`, which consumes a `Folder` and produces the number of folders on the
longest path from it down to a folder with no subfolders. A folder with no subfolders has depth 1.

```racket
(folder-depth (make-folder "home"
                           (list (make-folder "docs" empty)
                                 (make-folder "pics" (list (make-folder "2025" empty))))))
;; => 3, along home, pics, 2025
```

Write a second function for a list of folders that produces the greatest depth among them
(0 for an empty list), and have the two call each other.
