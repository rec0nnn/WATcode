;; Builds the route in an accumulator, newest node first, and forgets to reverse it.
(define (neighbours v g)
  (cond [(empty? g) empty]
        [(symbol=? v (first (first g))) (second (first g))]
        [else (neighbours v (rest g))]))

;; so-far: the route up to v, newest first, not including v
(define (route-from v end g so-far)
  (cond [(symbol=? v end) (cons v so-far)]
        [else (route-any (neighbours v g) end g (cons v so-far))]))

(define (route-any vs end g so-far)
  (cond [(empty? vs) false]
        [(member? (first vs) so-far) (route-any (rest vs) end g so-far)]
        [else (local [(define r (route-from (first vs) end g so-far))]
                (cond [(false? r) (route-any (rest vs) end g so-far)]
                      [else r]))]))

(define (find-route start end g)
  (route-from start end g empty))
