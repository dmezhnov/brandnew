/*
 * Rust names every thread with pthread_setname_np, which FreeBSD has since 12.2. Older ones
 * have only the function below. Hidden, so that a program that starts no thread drops it.
 */
typedef struct pthread *pthread_t;

void pthread_set_name_np(pthread_t thread, const char *name);

__attribute__((visibility("hidden"))) int pthread_setname_np(pthread_t thread,
                                                             const char *name) {
    pthread_set_name_np(thread, name);
    return 0;
}
