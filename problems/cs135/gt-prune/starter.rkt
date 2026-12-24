(define-struct region (name pop subs))
;; A Region is a (make-region Str Nat (listof Region))
;; pop: the people who live in this region but in none of its subs

;; (drop-small r limit) produces r without every sub-region whose total population is
;;   less than limit.
;; drop-small: Region Nat -> Region
(define (drop-small r limit)
  r)

(check-expect (drop-small (make-region "Solo" 2 empty) 10) (make-region "Solo" 2 empty))
