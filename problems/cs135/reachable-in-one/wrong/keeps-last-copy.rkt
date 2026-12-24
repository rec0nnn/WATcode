;; Removes repeats by keeping the last copy of each node, which breaks the order.
(define (neighbours v g)
  (cond [(empty? g) empty]
        [(symbol=? v (first (first g))) (second (first g))]
        [else (neighbours v (rest g))]))

(define (collect mids g)
  (cond [(empty? mids) empty]
        [else (append (neighbours (first mids) g) (collect (rest mids) g))]))

(define (dedupe nodes)
  (cond [(empty? nodes) empty]
        [(member? (first nodes) (rest nodes)) (dedupe (rest nodes))]
        [else (cons (first nodes) (dedupe (rest nodes)))]))

(define (two-steps v g)
  (dedupe (collect (neighbours v g) g)))
