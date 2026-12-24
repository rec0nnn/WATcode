(define-struct pt (x y))
;; A Pt is a (make-pt Num Num)
(define-struct rect (left top width height))
;; A Rect is a (make-rect Num Num Num Num)

;; (inside? p r) produces true if p is in r, edges included.
;; inside?: Pt Rect -> Bool
(define (inside? p r)
  false)

(check-expect (inside? (make-pt 50 50) (make-rect 0 0 10 10)) false)
