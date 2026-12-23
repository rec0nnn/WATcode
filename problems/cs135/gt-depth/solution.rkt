(define-struct folder (name subs))
;; A Folder is a (make-folder Str (listof Folder))

;; folder-depth: Folder -> Nat
(define (folder-depth f)
  (+ 1 (deepest (folder-subs f))))

;; (deepest lof) produces the greatest depth of the folders in lof, or 0 if there are none.
;; deepest: (listof Folder) -> Nat
(define (deepest lof)
  (cond [(empty? lof) 0]
        [else (max (folder-depth (first lof)) (deepest (rest lof)))]))

(check-expect (folder-depth (make-folder "home" empty)) 1)
(check-expect (folder-depth (make-folder "a" (list (make-folder "b" empty)))) 2)
