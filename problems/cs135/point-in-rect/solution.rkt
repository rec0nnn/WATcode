(define-struct pt (x y))
(define-struct rect (left top width height))

;; inside?: Pt Rect -> Bool
(define (inside? p r)
  (and (<= (rect-left r) (pt-x p) (+ (rect-left r) (rect-width r)))
       (<= (rect-top r) (pt-y p) (+ (rect-top r) (rect-height r)))))

(check-expect (inside? (make-pt 5 5) (make-rect 0 0 10 10)) true)
