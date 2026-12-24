;; Follows only the first subfolder at each level, so a deeper later branch is missed.
(define-struct folder (name subs))

(define (folder-depth f)
  (cond [(empty? (folder-subs f)) 1]
        [else (+ 1 (folder-depth (first (folder-subs f))))]))

(check-expect (folder-depth (make-folder "home" empty)) 1)
