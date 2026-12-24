(define-struct emp (name reports))
(define (team-size e)
  (+ 1 (length (emp-reports e))))
