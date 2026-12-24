;; Follows only the first neighbour it hasn't visited and gives up if that leads nowhere,
;; never backing up to try the others.
(define (neighbours v g)
  (cond [(empty? g) empty]
        [(symbol=? v (first (first g))) (second (first g))]
        [else (neighbours v (rest g))]))

(define (route-from v end g visited)
  (cond [(symbol=? v end) (list v)]
        [else (extend v (route-any (neighbours v g) end g (cons v visited)))]))

(define (route-any vs end g visited)
  (cond [(empty? vs) false]
        [(member? (first vs) visited) (route-any (rest vs) end g visited)]
        [else (route-from (first vs) end g visited)]))

(define (extend v r)
  (cond [(false? r) false]
        [else (cons v r)]))

(define (find-route start end g)
  (route-from start end g empty))
