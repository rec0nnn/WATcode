(define (count-longer words k)
  (cond [(empty? words) 0]
        [(>= (string-length (first words)) k)
         (+ 1 (count-longer (rest words) k))]
        [else (count-longer (rest words) k)]))
