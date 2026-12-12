# Sandbox image: a minimal Racket with the HtDP teaching languages and our grading harness.
# One throwaway container is started from this image for every submission.
ARG RACKET_VERSION=9.3
FROM racket/racket:${RACKET_VERSION}

# htdp-lib's printer pulls in racket/draw, which needs the Cairo/Pango shared libraries even
# though student programs never draw anything. Nothing else is installed.
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      libcairo2 libpango-1.0-0 libpangocairo-1.0-0 libjpeg62-turbo libglib2.0-0 \
 && rm -rf /var/lib/apt/lists/*

# Teaching languages (BSL / ISL / ISL+), installed and compiled at build time.
RUN raco pkg install --auto --batch --no-docs --scope installation htdp-lib

# The trusted harness, compiled ahead of time so a run never compiles anything.
COPY harness/ /opt/harness/
RUN raco make -v /opt/harness/runner.rkt

# Fail the build if the harness can't grade a trivial program.
RUN echo '{"nonce":"N","language":"bsl","code":"(check-expect (+ 1 1) 2)","tests":[]}' \
      | racket /opt/harness/runner.rkt | grep -q '"passed":true'

# An unprivileged user with no home directory and no login shell. The container also runs
# with a read-only root filesystem, so the only writable place is the /tmp tmpfs.
RUN useradd --uid 10001 --no-create-home --shell /usr/sbin/nologin sandbox
USER 10001:10001
ENV HOME=/tmp PLTUSERHOME=/tmp
WORKDIR /tmp

ENTRYPOINT ["racket", "/opt/harness/runner.rkt"]
