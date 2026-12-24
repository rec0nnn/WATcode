(define-struct tag (name kids))
;; A Tag is a (make-tag Sym (listof Tag))

;; (deepest-tag t) produces false if some tag in t is inside a tag of the same name, and
;;   otherwise the name of the deepest (then leftmost) tag in t.
;; deepest-tag: Tag -> (anyof Sym false)
(define (deepest-tag t)
  (tag-name t))

(check-expect (deepest-tag (make-tag 'p empty)) 'p)
