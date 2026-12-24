;; Builds the current word in an accumulator and only emits it on reaching a space, so a word
;; at the very end of the line is lost.
(define (split-acc cs word)
  (cond [(empty? cs) empty]
        [(char=? (first cs) #\space)
         (cond [(empty? word) (split-acc (rest cs) empty)]
               [else (cons (list->string (reverse word)) (split-acc (rest cs) empty))])]
        [else (split-acc (rest cs) (cons (first cs) word))]))

(define (split-words cs)
  (split-acc cs empty))
