;; Appends every neighbour's neighbours without removing repeats.
(define (neighbours v g)
  (cond [(empty? g) empty]
        [(symbol=? v (first (first g))) (second (first g))]
        [else (neighbours v (rest g))]))

(define (collect mids g)
  (cond [(empty? mids) empty]
        [else (append (neighbours (first mids) g) (collect (rest mids) g))]))

(define (two-steps v g)
  (collect (neighbours v g) g))
