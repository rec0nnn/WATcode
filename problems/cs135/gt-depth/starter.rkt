(define-struct folder (name subs))
;; A Folder is a (make-folder Str (listof Folder))

;; (folder-depth f) produces the number of folders on the longest path down from f.
;; folder-depth: Folder -> Nat
(define (folder-depth f)
  1)

(check-expect (folder-depth (make-folder "home" empty)) 1)
