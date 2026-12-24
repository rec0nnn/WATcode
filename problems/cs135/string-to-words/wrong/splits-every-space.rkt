;; Ends a word at every single space, so runs of spaces make empty words.
(define (first-word cs)
  (cond [(empty? cs) empty]
        [(char=? (first cs) #\space) empty]
        [else (cons (first cs) (first-word (rest cs)))]))

(define (after-space cs)
  (cond [(empty? cs) empty]
        [(char=? (first cs) #\space) (rest cs)]
        [else (after-space (rest cs))]))

(define (has-space? cs)
  (cond [(empty? cs) false]
        [(char=? (first cs) #\space) true]
        [else (has-space? (rest cs))]))

(define (split-words cs)
  (cond [(empty? cs) empty]
        [(has-space? cs) (cons (list->string (first-word cs))
                               (split-words (after-space cs)))]
        [else (list (list->string cs))]))
