(define-struct tag (name kids))
;; A Tag is a (make-tag Sym (listof Tag))

;; (nested? t above) is true if some tag in t has the same name as a tag above it, where
;;   above holds the names of the tags t is inside.
;; nested?: Tag (listof Sym) -> Bool
(define (nested? t above)
  (or (member? (tag-name t) above)
      (any-nested? (tag-kids t) (cons (tag-name t) above))))

;; (any-nested? lot above) is true if nested? holds for some tag in lot.
;; any-nested?: (listof Tag) (listof Sym) -> Bool
(define (any-nested? lot above)
  (cond [(empty? lot) false]
        [else (or (nested? (first lot) above) (any-nested? (rest lot) above))]))

;; A Found is a (list Sym Nat): a tag's name and its depth.

;; (deepest t d) produces the deepest, then leftmost, tag in t, where t is at depth d.
;; deepest: Tag Nat -> Found
(define (deepest t d)
  (best-of (tag-kids t) (+ d 1) (list (tag-name t) d)))

;; (best-of lot d best) produces the deepest tag in lot (at depth d) or best, whichever is
;;   deeper; best wins ties, since it comes earlier.
;; best-of: (listof Tag) Nat Found -> Found
(define (best-of lot d best)
  (cond [(empty? lot) best]
        [else (best-of (rest lot) d (deeper (deepest (first lot) d) best))]))

;; (deeper new old) produces new if it is strictly deeper than old, and old otherwise.
;; deeper: Found Found -> Found
(define (deeper new old)
  (cond [(> (second new) (second old)) new]
        [else old]))

;; deepest-tag: Tag -> (anyof Sym false)
(define (deepest-tag t)
  (cond [(nested? t empty) false]
        [else (first (deepest t 1))]))

(check-expect (deepest-tag (make-tag 'p empty)) 'p)
(check-expect (deepest-tag (make-tag 'div (list (make-tag 'div empty)))) false)
(check-expect (deepest-tag (make-tag 'r (list (make-tag 'a (list (make-tag 'c empty)))
                                              (make-tag 'b (list (make-tag 'd empty))))))
              'c)
