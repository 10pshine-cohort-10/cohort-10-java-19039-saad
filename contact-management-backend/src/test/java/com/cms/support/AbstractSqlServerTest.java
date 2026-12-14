package com.cms.support;

import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.testcontainers.containers.MSSQLServerContainer;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * Base class for tests that need a real Microsoft SQL Server. The container is
 * a JVM-wide singleton:
 * it is started once and never stopped by JUnit (Testcontainers' Ryuk removes
 * it at JVM exit), so it
 * outlives every cached Spring context. Tests are skipped (not failed) when
 * Docker is not available.
 */
@Testcontainers(disabledWithoutDocker = true)
public abstract class AbstractSqlServerTest {

    @ServiceConnection
    protected static final MSSQLServerContainer<?> SQL_SERVER = new MSSQLServerContainer<>(
            "mcr.microsoft.com/mssql/server:2022-latest").acceptLicense();

    static {
        SQL_SERVER.start();
    }
}