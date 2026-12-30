export interface SyllabusSection {
  id: string;
  title: string;
}

export interface SyllabusModule {
  id: string;
  number: number;
  title: string;
  sections: SyllabusSection[];
}

export interface SyllabusLevel {
  id: string;
  number: number;
  title: string;
  modules: SyllabusModule[];
}

export const SQL_SYLLABUS: SyllabusLevel[] = [
  {
    id: 'level-1',
    number: 1,
    title: 'SQL Fundamentals',
    modules: [
      {
        id: 'm1',
        number: 1,
        title: 'Introduction to Databases and SQL',
        sections: [
          { id: '1.1', title: 'Database fundamentals' },
          { id: '1.2', title: 'SQL introduction' },
          { id: '1.3', title: 'Database systems' },
          { id: '1.4', title: 'MySQL environment' },
        ],
      },
      {
        id: 'm2',
        number: 2,
        title: 'Database and Table Operations',
        sections: [
          { id: '2.1', title: 'Database operations' },
          { id: '2.2', title: 'Table operations' },
          { id: '2.3', title: 'Table modification' },
        ],
      },
      {
        id: 'm3',
        number: 3,
        title: 'SQL Data Types',
        sections: [
          { id: '3.1', title: 'Numeric data types' },
          { id: '3.2', title: 'String data types' },
          { id: '3.3', title: 'Date and time data types' },
          { id: '3.4', title: 'Other data types' },
          { id: '3.5', title: 'Data type concepts' },
        ],
      },
      {
        id: 'm4',
        number: 4,
        title: 'SQL Commands and Categories',
        sections: [
          { id: '4.1', title: 'DDL — Data Definition Language' },
          { id: '4.2', title: 'DML — Data Manipulation Language' },
          { id: '4.3', title: 'DQL — Data Query Language' },
          { id: '4.4', title: 'DCL — Data Control Language' },
          { id: '4.5', title: 'TCL — Transaction Control Language' },
          { id: '4.6', title: 'Additional command concepts' },
        ],
      },
      {
        id: 'm5',
        number: 5,
        title: 'Data Manipulation — INSERT, UPDATE, DELETE',
        sections: [
          { id: '5.1', title: 'INSERT' },
          { id: '5.2', title: 'UPDATE' },
          { id: '5.3', title: 'DELETE' },
        ],
      },
    ],
  },
  {
    id: 'level-2',
    number: 2,
    title: 'Core SQL Querying',
    modules: [
      {
        id: 'm6',
        number: 6,
        title: 'SELECT Statement and Query Fundamentals',
        sections: [
          { id: '6.1', title: 'SELECT basics' },
          { id: '6.2', title: 'SQL operators' },
          { id: '6.3', title: 'Operator concepts' },
        ],
      },
      {
        id: 'm7',
        number: 7,
        title: 'SQL Clauses',
        sections: [
          { id: '7.1', title: 'FROM' },
          { id: '7.2', title: 'WHERE' },
          { id: '7.3', title: 'GROUP BY' },
          { id: '7.4', title: 'HAVING' },
          { id: '7.5', title: 'ORDER BY' },
          { id: '7.6', title: 'LIMIT' },
          { id: '7.7', title: 'OFFSET' },
          { id: '7.8', title: 'Other query clauses' },
        ],
      },
      {
        id: 'm8',
        number: 8,
        title: 'SQL Functions',
        sections: [
          { id: '8.1', title: 'Function fundamentals' },
          { id: '8.2', title: 'Aggregate functions' },
          { id: '8.3', title: 'String functions' },
          { id: '8.4', title: 'Numeric functions' },
          { id: '8.5', title: 'Date and time functions' },
          { id: '8.6', title: 'Conversion functions' },
          { id: '8.7', title: 'Conditional functions' },
          { id: '8.8', title: 'Mathematical and information functions' },
          { id: '8.9', title: 'JSON functions' },
        ],
      },
    ],
  },
  {
    id: 'level-3',
    number: 3,
    title: 'Intermediate SQL',
    modules: [
      {
        id: 'm9',
        number: 9,
        title: 'Constraints and Keys',
        sections: [
          { id: '9.1', title: 'Constraints' },
          { id: '9.2', title: 'Types of constraints' },
          { id: '9.3', title: 'Keys in databases' },
          { id: '9.4', title: 'Referential integrity' },
        ],
      },
      {
        id: 'm10',
        number: 10,
        title: 'Relationships and Joins',
        sections: [
          { id: '10.1', title: 'Database relationships' },
          { id: '10.2', title: 'JOIN fundamentals' },
          { id: '10.3', title: 'Types of joins' },
          { id: '10.4', title: 'Advanced join concepts' },
        ],
      },
      {
        id: 'm11',
        number: 11,
        title: 'Subqueries and Nested Queries',
        sections: [
          { id: '11.1', title: 'Subquery fundamentals' },
          { id: '11.2', title: 'Subqueries based on location' },
          { id: '11.3', title: 'Subqueries based on behavior' },
          { id: '11.4', title: 'Subquery operators' },
          { id: '11.5', title: 'Advanced subquery concepts' },
        ],
      },
      {
        id: 'm12',
        number: 12,
        title: 'Set Operations',
        sections: [
          { id: '12.1', title: 'Set operation fundamentals' },
          { id: '12.2', title: 'Set operators' },
          { id: '12.3', title: 'Set operation concepts' },
          { id: '12.4', title: 'Related concepts' },
        ],
      },
    ],
  },
  {
    id: 'level-4',
    number: 4,
    title: 'Advanced SQL Querying',
    modules: [
      {
        id: 'm13',
        number: 13,
        title: 'Common Table Expressions (CTEs)',
        sections: [
          { id: '13.1', title: 'CTE fundamentals' },
          { id: '13.2', title: 'Types of CTEs' },
          { id: '13.3', title: 'Recursive CTE concepts' },
        ],
      },
      {
        id: 'm14',
        number: 14,
        title: 'Window Functions',
        sections: [
          { id: '14.1', title: 'Window function fundamentals' },
          { id: '14.2', title: 'Ranking functions' },
          { id: '14.3', title: 'Value functions' },
          { id: '14.4', title: 'Aggregate window functions' },
          { id: '14.5', title: 'Advanced window concepts' },
        ],
      },
      {
        id: 'm15',
        number: 15,
        title: 'Advanced Data Transformation',
        sections: [
          { id: '15.1', title: 'Conditional transformations' },
          { id: '15.2', title: 'Advanced grouping' },
          { id: '15.3', title: 'Advanced filtering' },
          { id: '15.4', title: 'Advanced SQL patterns' },
        ],
      },
    ],
  },
  {
    id: 'level-5',
    number: 5,
    title: 'Database Design and Architecture',
    modules: [
      {
        id: 'm16',
        number: 16,
        title: 'Database Design and Normalization',
        sections: [
          { id: '16.1', title: 'Database design fundamentals' },
          { id: '16.2', title: 'Functional dependencies' },
          { id: '16.3', title: 'Normalization' },
          { id: '16.4', title: 'Database design strategies' },
        ],
      },
    ],
  },
  {
    id: 'level-6',
    number: 6,
    title: 'Transactions and Concurrency',
    modules: [
      {
        id: 'm17',
        number: 17,
        title: 'Transaction Management',
        sections: [
          { id: '17.1', title: 'Transaction fundamentals' },
          { id: '17.2', title: 'TCL commands' },
          { id: '17.3', title: 'ACID properties' },
          { id: '17.4', title: 'Transaction isolation levels' },
          { id: '17.5', title: 'Concurrency problems' },
          { id: '17.6', title: 'Locking' },
          { id: '17.7', title: 'MySQL transaction internals' },
        ],
      },
    ],
  },
  {
    id: 'level-7',
    number: 7,
    title: 'Indexing and Query Optimization',
    modules: [
      {
        id: 'm18',
        number: 18,
        title: 'Indexes and Performance Tuning',
        sections: [
          { id: '18.1', title: 'Index fundamentals' },
          { id: '18.2', title: 'Types of indexes' },
          { id: '18.3', title: 'Index operations' },
          { id: '18.4', title: 'Composite index concepts' },
          { id: '18.5', title: 'Query optimization' },
          { id: '18.6', title: 'EXPLAIN and performance tools' },
          { id: '18.7', title: 'Query performance improvement' },
        ],
      },
    ],
  },
  {
    id: 'level-8',
    number: 8,
    title: 'Advanced Database Objects and Programmability',
    modules: [
      {
        id: 'm19',
        number: 19,
        title: 'Views, Stored Programs and Triggers',
        sections: [
          { id: '19.1', title: 'Views' },
          { id: '19.2', title: 'Stored procedures' },
          { id: '19.3', title: 'Stored function' },
          { id: '19.4', title: 'Control-flow statements' },
          { id: '19.5', title: 'Cursors' },
          { id: '19.6', title: 'Error and exception handling' },
          { id: '19.7', title: 'Triggers' },
          { id: '19.8', title: 'Events' },
        ],
      },
    ],
  },
  {
    id: 'level-9',
    number: 9,
    title: 'Security, Administration and Database Operations',
    modules: [
      {
        id: 'm20',
        number: 20,
        title: 'SQL Security and Database Administration',
        sections: [
          { id: '20.1', title: 'User management' },
          { id: '20.2', title: 'Privileges and security' },
          { id: '20.3', title: 'Database security' },
          { id: '20.4', title: 'Database administration' },
          { id: '20.5', title: 'Backup and recovery' },
        ],
      },
    ],
  },
  {
    id: 'level-10',
    number: 10,
    title: 'Specialized and Professional SQL',
    modules: [
      {
        id: 'm21',
        number: 21,
        title: 'Advanced MySQL Features',
        sections: [
          { id: '21.1', title: 'JSON and semi-structured data' },
          { id: '21.2', title: 'Full-text search' },
          { id: '21.3', title: 'Temporary and derived objects' },
          { id: '21.4', title: 'Partitioning' },
          { id: '21.5', title: 'Spatial SQL' },
        ],
      },
      {
        id: 'm22',
        number: 22,
        title: 'Database Architecture and Internals',
        sections: [
          { id: '22.1', title: 'MySQL architecture' },
          { id: '22.2', title: 'InnoDB internals' },
          { id: '22.3', title: 'Storage concepts' },
          { id: '22.4', title: 'Query processing' },
        ],
      },
      {
        id: 'm23',
        number: 23,
        title: 'Replication, High Availability and Scaling',
        sections: [
          { id: '23.1', title: 'Replication' },
          { id: '23.2', title: 'High availability' },
          { id: '23.3', title: 'Scaling databases' },
        ],
      },
      {
        id: 'm24',
        number: 24,
        title: 'SQL Integration with Application Development',
        sections: [
          { id: '24.1', title: 'SQL with Python' },
          { id: '24.2', title: 'SQL with Django' },
          { id: '24.3', title: 'SQL with APIs and backend systems' },
        ],
      },
    ],
  },
  {
    id: 'level-11',
    number: 11,
    title: 'Practical SQL and Interview Preparation',
    modules: [
      {
        id: 'm25',
        number: 25,
        title: 'SQL Problem-Solving Patterns',
        sections: [
          { id: '25.1', title: 'Beginner problems' },
          { id: '25.2', title: 'Intermediate problems' },
          { id: '25.3', title: 'Advanced problems' },
        ],
      },
      {
        id: 'm26',
        number: 26,
        title: 'SQL Interview Theory',
        sections: [
          { id: '26.1', title: 'Fundamentals' },
          { id: '26.2', title: 'Intermediate' },
          { id: '26.3', title: 'Advanced' },
        ],
      },
    ],
  },
];
