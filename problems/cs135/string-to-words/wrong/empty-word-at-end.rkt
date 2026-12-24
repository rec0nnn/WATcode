;; Checks for the end of the line before skipping spaces, so trailing spaces make a "" word.
(define (skip-spaces cs)
  (cond [(empty? cs) empty]
        [(char=? (first cs) #\space) (skip-spaces (rest cs))]
        [else cs]))

(define (first-word cs)
  (cond [(empty? cs) empty]
        [(char=? (first cs) #\space) empty]
        [else (cons (first cs) (first-word (rest cs)))]))

(define (after-word cs)
  (cond [(empty? cs) empty]
        [(char=? (first cs) #\space) cs]
        [else (after-word (rest cs))]))

(define (split-words cs)
  (cond [(empty? cs) empty]
        [else (local [(define start (skip-spaces cs))]
                (cons (list->string (first-word start))
                      (split-words (after-word start))))]))
